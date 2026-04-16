//! Serrure — On-chain policy & guardrails for autonomous agents.
//!
//! A principal creates a Serrure (lock) account bound to an agent's Masque.
//! Every Ombre payment CPIs into `check` before settlement. If the policy
//! rejects, the settlement instruction fails and the money never moves.
//!
//! Enforced constraints:
//!   - per-tx max spend
//!   - rolling window rate limit (N transactions per window_seconds)
//!   - cumulative daily/total spend cap
//!   - merchant allowlist (root of a merkle tree of allowed merchants)
//!   - circuit breaker (principal-triggered global pause)

use anchor_lang::prelude::*;

declare_id!("SerrureP011111111111111111111111111111111111");

pub const WINDOW_SLOTS: usize = 16; // sliding window of recent tx timestamps

#[program]
pub mod serrure {
    use super::*;

    pub fn create(
        ctx: Context<CreatePolicy>,
        agent: Pubkey,
        policy: PolicyParams,
    ) -> Result<()> {
        let s = &mut ctx.accounts.serrure;
        s.principal = ctx.accounts.principal.key();
        s.agent = agent;
        s.params = policy;
        s.spent_total = 0;
        s.spent_day = 0;
        s.day_anchor = Clock::get()?.unix_timestamp;
        s.window = [0i64; WINDOW_SLOTS];
        s.window_head = 0;
        s.paused = false;
        Ok(())
    }

    /// Principal updates policy parameters. Requires a fresh sig.
    pub fn update(ctx: Context<UpdatePolicy>, policy: PolicyParams) -> Result<()> {
        let s = &mut ctx.accounts.serrure;
        require_keys_eq!(s.principal, ctx.accounts.principal.key(), SerrureError::NotPrincipal);
        s.params = policy;
        emit!(PolicyUpdated { agent: s.agent });
        Ok(())
    }

    /// Trip the circuit breaker. Principal-only. All subsequent checks fail.
    pub fn pause(ctx: Context<Pause>) -> Result<()> {
        let s = &mut ctx.accounts.serrure;
        require_keys_eq!(s.principal, ctx.accounts.principal.key(), SerrureError::NotPrincipal);
        s.paused = true;
        emit!(SerrurePaused { agent: s.agent });
        Ok(())
    }

    pub fn unpause(ctx: Context<Pause>) -> Result<()> {
        let s = &mut ctx.accounts.serrure;
        require_keys_eq!(s.principal, ctx.accounts.principal.key(), SerrureError::NotPrincipal);
        s.paused = false;
        Ok(())
    }

    /// Check a proposed payment. Called by Ombre via CPI before settlement.
    /// On success, the Serrure's bookkeeping is updated (amount added, window
    /// slot written). On failure, the whole parent tx unwinds — no spend.
    pub fn check(
        ctx: Context<CheckPolicy>,
        amount_lamports: u64,
        merchant: Pubkey,
        merkle_proof: Vec<[u8; 32]>,
    ) -> Result<()> {
        let s = &mut ctx.accounts.serrure;
        let now = Clock::get()?.unix_timestamp;

        // Circuit breaker
        require!(!s.paused, SerrureError::CircuitBreakerTripped);

        // Agent must sign (binds this check to the agent's own instruction)
        require_keys_eq!(s.agent, ctx.accounts.agent.key(), SerrureError::WrongAgent);

        // Per-tx max
        require!(
            amount_lamports <= s.params.max_per_tx_lamports,
            SerrureError::ExceedsPerTxLimit
        );

        // Rolling window rate limit
        let window_start = now - s.params.window_seconds;
        let hits_in_window = s.window.iter().filter(|&&t| t >= window_start).count() as u32;
        require!(
            hits_in_window < s.params.max_per_window,
            SerrureError::RateLimited
        );

        // Daily cap (reset if we're in a new day)
        const DAY: i64 = 86_400;
        if now - s.day_anchor >= DAY {
            s.day_anchor = now;
            s.spent_day = 0;
        }
        let new_day_spent = s
            .spent_day
            .checked_add(amount_lamports)
            .ok_or(SerrureError::DailyCapExceeded)?;
        require!(
            new_day_spent <= s.params.max_per_day_lamports,
            SerrureError::DailyCapExceeded
        );

        // Total cap (lifetime of this Serrure)
        let new_total = s
            .spent_total
            .checked_add(amount_lamports)
            .ok_or(SerrureError::TotalCapExceeded)?;
        if s.params.max_total_lamports > 0 {
            require!(new_total <= s.params.max_total_lamports, SerrureError::TotalCapExceeded);
        }

        // Merchant allowlist (merkle proof against merchants_root).
        // An empty root = allow any merchant.
        if s.params.merchants_root != [0u8; 32] {
            require!(
                verify_merkle(&merkle_proof, &merchant.to_bytes(), &s.params.merchants_root),
                SerrureError::MerchantNotAllowed
            );
        }

        // Commit
        s.spent_day = new_day_spent;
        s.spent_total = new_total;
        s.window[s.window_head as usize] = now;
        s.window_head = (s.window_head + 1) % WINDOW_SLOTS as u8;

        emit!(PolicyChecked {
            agent: s.agent,
            amount: amount_lamports,
            merchant,
        });
        Ok(())
    }
}

// -------- Accounts --------

#[derive(Accounts)]
#[instruction(agent: Pubkey)]
pub struct CreatePolicy<'info> {
    #[account(
        init,
        payer = principal,
        space = 8 + Serrure::SIZE,
        seeds = [b"serrure", principal.key().as_ref(), agent.as_ref()],
        bump
    )]
    pub serrure: Account<'info, Serrure>,
    #[account(mut)]
    pub principal: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct UpdatePolicy<'info> {
    #[account(mut)]
    pub serrure: Account<'info, Serrure>,
    pub principal: Signer<'info>,
}

#[derive(Accounts)]
pub struct Pause<'info> {
    #[account(mut)]
    pub serrure: Account<'info, Serrure>,
    pub principal: Signer<'info>,
}

#[derive(Accounts)]
pub struct CheckPolicy<'info> {
    #[account(mut)]
    pub serrure: Account<'info, Serrure>,
    pub agent: Signer<'info>,
}

// -------- State --------

#[derive(AnchorSerialize, AnchorDeserialize, Clone, Copy, Debug)]
pub struct PolicyParams {
    pub max_per_tx_lamports: u64,       //  8
    pub max_per_day_lamports: u64,      //  8
    pub max_total_lamports: u64,        //  8  (0 = unlimited)
    pub max_per_window: u32,            //  4
    pub window_seconds: i64,            //  8
    pub merchants_root: [u8; 32],       // 32  ([0;32] = allow any)
}

#[account]
pub struct Serrure {
    pub principal: Pubkey,                // 32
    pub agent: Pubkey,                    // 32
    pub params: PolicyParams,             // 68
    pub spent_day: u64,                   //  8
    pub spent_total: u64,                 //  8
    pub day_anchor: i64,                  //  8
    pub window: [i64; WINDOW_SLOTS],      // 8 * 16 = 128
    pub window_head: u8,                  //  1
    pub paused: bool,                     //  1
}

impl Serrure {
    pub const SIZE: usize =
        32 + 32 + (8 + 8 + 8 + 4 + 8 + 32) + 8 + 8 + 8 + (8 * WINDOW_SLOTS) + 1 + 1;
}

// -------- Events --------

#[event]
pub struct PolicyUpdated { pub agent: Pubkey }

#[event]
pub struct PolicyChecked {
    pub agent: Pubkey,
    pub amount: u64,
    pub merchant: Pubkey,
}

#[event]
pub struct SerrurePaused { pub agent: Pubkey }

// -------- Errors --------

#[error_code]
pub enum SerrureError {
    #[msg("Signer is not the principal of this Serrure.")]
    NotPrincipal,
    #[msg("Signer is not the agent bound to this Serrure.")]
    WrongAgent,
    #[msg("Circuit breaker is tripped; Serrure paused.")]
    CircuitBreakerTripped,
    #[msg("Payment exceeds the per-transaction limit.")]
    ExceedsPerTxLimit,
    #[msg("Rate-limited: too many transactions in the window.")]
    RateLimited,
    #[msg("Daily spend cap exceeded.")]
    DailyCapExceeded,
    #[msg("Lifetime spend cap exceeded.")]
    TotalCapExceeded,
    #[msg("Merchant is not in the allowlist.")]
    MerchantNotAllowed,
}

// -------- Helpers --------

/// Minimal merkle proof verifier. Leaves are hashed once with the domain
/// separator byte 0x00, internal nodes with 0x01.
fn verify_merkle(proof: &[[u8; 32]], leaf: &[u8], root: &[u8; 32]) -> bool {
    use anchor_lang::solana_program::hash::hashv;
    let mut acc = hashv(&[&[0u8], leaf]).to_bytes();
    for sib in proof {
        let (l, r) = if acc <= *sib { (acc, *sib) } else { (*sib, acc) };
        acc = hashv(&[&[1u8], &l, &r]).to_bytes();
    }
    &acc == root
}
