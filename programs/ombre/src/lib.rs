//! Ombre — Private payment rails.
//!
//! Agents deposit into the Ombre pool against a one-time stealth commitment
//! (Poseidon hash of viewing key + amount + nonce). To spend, the agent posts
//! a settlement instruction referencing the commitment and an x402 payment
//! descriptor. Before any lamports move, Ombre CPIs into Serrure::check —
//! if the Serrure rejects, the whole transaction unwinds and nothing moves.
//!
//! The commitment scheme in this reference is intentionally simplified:
//! real deployment uses Light Protocol compressed accounts + ZK proofs that
//! the commitment decommits to a valid (recipient, amount) pair. The CPI
//! shape to Serrure is real.

use anchor_lang::prelude::*;

declare_id!("OmbrePoo111111111111111111111111111111111111");

#[program]
pub mod ombre {
    use super::*;

    pub fn init_pool(ctx: Context<InitPool>) -> Result<()> {
        let p = &mut ctx.accounts.pool;
        p.authority = ctx.accounts.authority.key();
        p.total_deposited = 0;
        p.total_settled = 0;
        p.commitment_count = 0;
        Ok(())
    }

    /// Deposit into the pool under a stealth commitment.
    /// `commitment` = H(viewing_key || amount || nonce) computed client-side.
    pub fn deposit(
        ctx: Context<Deposit>,
        commitment: [u8; 32],
        amount_lamports: u64,
    ) -> Result<()> {
        let p = &mut ctx.accounts.pool;

        // Move lamports: depositor -> pool vault
        let cpi = anchor_lang::system_program::Transfer {
            from: ctx.accounts.depositor.to_account_info(),
            to: ctx.accounts.vault.to_account_info(),
        };
        let cpi_ctx = CpiContext::new(ctx.accounts.system_program.to_account_info(), cpi);
        anchor_lang::system_program::transfer(cpi_ctx, amount_lamports)?;

        // Record the commitment (leaf in the Ombre commitment tree, indexed off-chain)
        let note = &mut ctx.accounts.note;
        note.commitment = commitment;
        note.amount = amount_lamports;
        note.deposited_at = Clock::get()?.unix_timestamp;
        note.spent = false;

        p.total_deposited = p.total_deposited.saturating_add(amount_lamports);
        p.commitment_count = p.commitment_count.saturating_add(1);

        emit!(Deposited { commitment, amount: amount_lamports });
        Ok(())
    }

    /// Settle an x402 payment privately.
    ///
    /// The agent proves (off-chain, in a ZK circuit for the real version)
    /// ownership of `commitment`, then supplies an `x402_descriptor_hash`
    /// committing to the merchant + amount. We CPI into Serrure::check with
    /// the disclosed (amount, merchant) pair — the principal can see all of
    /// this via their viewing key, but the public chain sees only hashes.
    pub fn settle<'info>(
        ctx: Context<'_, '_, '_, 'info, Settle<'info>>,
        amount_lamports: u64,
        merchant: Pubkey,
        x402_descriptor_hash: [u8; 32],
        serrure_merkle_proof: Vec<[u8; 32]>,
    ) -> Result<()> {
        let note = &mut ctx.accounts.note;
        let p = &mut ctx.accounts.pool;

        require!(!note.spent, OmbreError::NoteAlreadySpent);
        require!(note.amount >= amount_lamports, OmbreError::InsufficientCommitment);

        // --- CPI INTO SERRURE --- //
        // If Serrure rejects, the entire tx unwinds — no vault outflow.
        let cpi_program = ctx.accounts.serrure_program.to_account_info();
        let cpi_accounts = serrure::cpi::accounts::CheckPolicy {
            serrure: ctx.accounts.serrure.to_account_info(),
            agent: ctx.accounts.agent.to_account_info(),
        };
        let cpi_ctx = CpiContext::new(cpi_program, cpi_accounts);
        serrure::cpi::check(cpi_ctx, amount_lamports, merchant, serrure_merkle_proof)?;
        // --- Serrure cleared. Safe to move money. --- //

        // Transfer from vault -> merchant recipient. In production this is
        // driven by the x402 settlement message; here we just move lamports.
        **ctx.accounts.vault.to_account_info().try_borrow_mut_lamports()? -=
            amount_lamports;
        **ctx.accounts.merchant_account.to_account_info().try_borrow_mut_lamports()? +=
            amount_lamports;

        note.spent = true;
        p.total_settled = p.total_settled.saturating_add(amount_lamports);

        emit!(Settled {
            agent: ctx.accounts.agent.key(),
            x402_descriptor_hash,
            amount: amount_lamports,
        });
        Ok(())
    }
}

// -------- Accounts --------

#[derive(Accounts)]
pub struct InitPool<'info> {
    #[account(
        init,
        payer = authority,
        space = 8 + Pool::SIZE,
        seeds = [b"ombre", b"pool"],
        bump
    )]
    pub pool: Account<'info, Pool>,
    /// CHECK: vault PDA holds pooled lamports
    #[account(
        mut,
        seeds = [b"ombre", b"vault"],
        bump
    )]
    pub vault: UncheckedAccount<'info>,
    #[account(mut)]
    pub authority: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
#[instruction(commitment: [u8; 32])]
pub struct Deposit<'info> {
    #[account(mut, seeds = [b"ombre", b"pool"], bump)]
    pub pool: Account<'info, Pool>,
    /// CHECK: vault lamport holder
    #[account(mut, seeds = [b"ombre", b"vault"], bump)]
    pub vault: UncheckedAccount<'info>,
    #[account(
        init,
        payer = depositor,
        space = 8 + Note::SIZE,
        seeds = [b"note", commitment.as_ref()],
        bump
    )]
    pub note: Account<'info, Note>,
    #[account(mut)]
    pub depositor: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct Settle<'info> {
    #[account(mut, seeds = [b"ombre", b"pool"], bump)]
    pub pool: Account<'info, Pool>,
    /// CHECK: vault
    #[account(mut, seeds = [b"ombre", b"vault"], bump)]
    pub vault: UncheckedAccount<'info>,
    #[account(mut)]
    pub note: Account<'info, Note>,
    /// CHECK: merchant receives lamports
    #[account(mut)]
    pub merchant_account: UncheckedAccount<'info>,
    pub agent: Signer<'info>,

    // Serrure CPI wiring
    /// CHECK: Serrure policy account, validated inside the Serrure program
    #[account(mut)]
    pub serrure: UncheckedAccount<'info>,
    /// CHECK: Serrure program id, validated by address match
    #[account(address = serrure::ID)]
    pub serrure_program: UncheckedAccount<'info>,
}

// -------- State --------

#[account]
pub struct Pool {
    pub authority: Pubkey,    // 32
    pub total_deposited: u64, //  8
    pub total_settled: u64,   //  8
    pub commitment_count: u64,//  8
}
impl Pool { pub const SIZE: usize = 32 + 8 + 8 + 8; }

#[account]
pub struct Note {
    pub commitment: [u8; 32], // 32
    pub amount: u64,          //  8
    pub deposited_at: i64,    //  8
    pub spent: bool,          //  1
}
impl Note { pub const SIZE: usize = 32 + 8 + 8 + 1; }

// -------- Events --------

#[event]
pub struct Deposited {
    pub commitment: [u8; 32],
    pub amount: u64,
}

#[event]
pub struct Settled {
    pub agent: Pubkey,
    pub x402_descriptor_hash: [u8; 32],
    pub amount: u64,
}

// -------- Errors --------

#[error_code]
pub enum OmbreError {
    #[msg("This commitment has already been spent.")]
    NoteAlreadySpent,
    #[msg("Commitment does not cover the requested amount.")]
    InsufficientCommitment,
}
