//! Masque — Agent identity, credentials and attestation registry.
//!
//! A principal (human, DAO, company) issues a Masque (credential) to an agent.
//! The credential is a PDA keyed by principal + agent_pubkey. Every agent
//! action can be attested on-chain, building a reputation graph. Principals
//! can revoke their Masques at any time; the network rejects the agent on
//! the next block.

use anchor_lang::prelude::*;

declare_id!("MasqueReg11111111111111111111111111111111111");

#[program]
pub mod masque {
    use super::*;

    /// Issue a new Masque credential to an agent.
    ///
    /// The principal signs. A PDA is created at seeds
    /// [b"masque", principal, agent_pubkey]. The caller supplies a scope
    /// descriptor (32-byte hash pointing to off-chain scope policy), a
    /// lifespan (unix seconds), and an initial reputation seed.
    pub fn issue(
        ctx: Context<Issue>,
        agent_pubkey: Pubkey,
        scope_hash: [u8; 32],
        lifespan_seconds: i64,
    ) -> Result<()> {
        let masque = &mut ctx.accounts.masque;
        let clock = Clock::get()?;

        masque.principal = ctx.accounts.principal.key();
        masque.agent = agent_pubkey;
        masque.scope_hash = scope_hash;
        masque.issued_at = clock.unix_timestamp;
        masque.expires_at = clock.unix_timestamp
            .checked_add(lifespan_seconds)
            .ok_or(MasqueError::LifespanOverflow)?;
        masque.revoked_at = 0;
        masque.action_count = 0;
        masque.reputation = 100; // base reputation

        emit!(MasqueIssued {
            principal: masque.principal,
            agent: masque.agent,
            expires_at: masque.expires_at,
        });

        Ok(())
    }

    /// Attest an action taken by the agent.
    ///
    /// The agent signs. `action_hash` is a 32-byte digest of the off-chain
    /// action payload (tx params, merchant, amount range, etc.). This grows
    /// the agent's reputation and is indexed off-chain for reputation queries.
    pub fn attest(ctx: Context<Attest>, action_hash: [u8; 32]) -> Result<()> {
        let masque = &mut ctx.accounts.masque;
        let clock = Clock::get()?;

        require!(masque.revoked_at == 0, MasqueError::MasqueRevoked);
        require!(clock.unix_timestamp < masque.expires_at, MasqueError::MasqueExpired);
        require_keys_eq!(
            masque.agent,
            ctx.accounts.agent.key(),
            MasqueError::WrongAgent
        );

        masque.action_count = masque.action_count.checked_add(1).unwrap_or(u64::MAX);
        // Bounded reputation growth: +1 per action, capped at 10_000.
        if masque.reputation < 10_000 {
            masque.reputation = masque.reputation.saturating_add(1);
        }
        masque.last_action_at = clock.unix_timestamp;
        masque.last_action_hash = action_hash;

        emit!(ActionAttested {
            agent: masque.agent,
            action_hash,
            reputation: masque.reputation,
        });

        Ok(())
    }

    /// Revoke a Masque. Only the principal can call this.
    /// Revocation is network-visible immediately — every downstream
    /// Serrure policy and Ombre relayer checks `revoked_at > 0` and rejects.
    pub fn revoke(ctx: Context<Revoke>, reason: u8) -> Result<()> {
        let masque = &mut ctx.accounts.masque;
        let clock = Clock::get()?;

        require!(masque.revoked_at == 0, MasqueError::AlreadyRevoked);
        require_keys_eq!(
            masque.principal,
            ctx.accounts.principal.key(),
            MasqueError::NotPrincipal
        );

        masque.revoked_at = clock.unix_timestamp;
        masque.revocation_reason = reason;

        emit!(MasqueRevoked {
            principal: masque.principal,
            agent: masque.agent,
            reason,
            at: clock.unix_timestamp,
        });

        Ok(())
    }

    /// Rotate a Masque's scope hash (e.g. when policy changes).
    /// Does not reset reputation.
    pub fn rotate_scope(ctx: Context<Rotate>, new_scope_hash: [u8; 32]) -> Result<()> {
        let masque = &mut ctx.accounts.masque;
        require_keys_eq!(
            masque.principal,
            ctx.accounts.principal.key(),
            MasqueError::NotPrincipal
        );
        masque.scope_hash = new_scope_hash;
        Ok(())
    }
}

// -------- Accounts --------

#[derive(Accounts)]
#[instruction(agent_pubkey: Pubkey)]
pub struct Issue<'info> {
    #[account(
        init,
        payer = principal,
        space = 8 + Masque::SIZE,
        seeds = [b"masque", principal.key().as_ref(), agent_pubkey.as_ref()],
        bump
    )]
    pub masque: Account<'info, Masque>,
    #[account(mut)]
    pub principal: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct Attest<'info> {
    #[account(mut)]
    pub masque: Account<'info, Masque>,
    pub agent: Signer<'info>,
}

#[derive(Accounts)]
pub struct Revoke<'info> {
    #[account(mut)]
    pub masque: Account<'info, Masque>,
    pub principal: Signer<'info>,
}

#[derive(Accounts)]
pub struct Rotate<'info> {
    #[account(mut)]
    pub masque: Account<'info, Masque>,
    pub principal: Signer<'info>,
}

// -------- State --------

#[account]
pub struct Masque {
    pub principal: Pubkey,          // 32
    pub agent: Pubkey,              // 32
    pub scope_hash: [u8; 32],       // 32
    pub issued_at: i64,             //  8
    pub expires_at: i64,            //  8
    pub revoked_at: i64,            //  8  (0 = active)
    pub revocation_reason: u8,      //  1
    pub action_count: u64,          //  8
    pub reputation: u32,            //  4  (bounded 0..=10_000)
    pub last_action_at: i64,        //  8
    pub last_action_hash: [u8; 32], // 32
}

impl Masque {
    pub const SIZE: usize = 32 + 32 + 32 + 8 + 8 + 8 + 1 + 8 + 4 + 8 + 32;

    pub fn is_active(&self, now: i64) -> bool {
        self.revoked_at == 0 && now < self.expires_at
    }
}

// -------- Events --------

#[event]
pub struct MasqueIssued {
    pub principal: Pubkey,
    pub agent: Pubkey,
    pub expires_at: i64,
}

#[event]
pub struct ActionAttested {
    pub agent: Pubkey,
    pub action_hash: [u8; 32],
    pub reputation: u32,
}

#[event]
pub struct MasqueRevoked {
    pub principal: Pubkey,
    pub agent: Pubkey,
    pub reason: u8,
    pub at: i64,
}

// -------- Errors --------

#[error_code]
pub enum MasqueError {
    #[msg("The Masque has been revoked by its principal.")]
    MasqueRevoked,
    #[msg("The Masque has expired.")]
    MasqueExpired,
    #[msg("Signer is not the agent bound to this Masque.")]
    WrongAgent,
    #[msg("Only the principal may revoke this Masque.")]
    NotPrincipal,
    #[msg("This Masque is already revoked.")]
    AlreadyRevoked,
    #[msg("Lifespan arithmetic overflow.")]
    LifespanOverflow,
}
