import CodeBlock from '@/components/docs/CodeBlock';
import Callout from '@/components/docs/Callout';

export const metadata = { title: 'Arsene Docs — Architecture' };

export default function Architecture() {
  return (
    <>
      <div className="font-mono text-xs uppercase tracking-[0.25em] text-smoke mb-3">Start</div>
      <h1 className="font-serif text-4xl md:text-5xl text-cream mb-5">Architecture</h1>
      <p>
        Arsene is three Anchor programs plus an SDK. The programs are independent accounts — you can deploy Masque without Ombre — but they compose cleanly. The defining move is the <strong>CPI from Ombre into Serrure</strong>: every payment is policy-checked in the same transaction that moves the funds. No hook, no callback, no race.
      </p>

      <h2 className="font-serif text-2xl text-cream mt-8 mb-3">Data flow</h2>
      <CodeBlock filename="high-level" lang="txt" code={`                 ┌──────────────────────────┐
 PRINCIPAL ────► │   MASQUE Registry        │ ◄──── Revocation
 (human /        │   (PDA per agent)        │       Reputation
  DAO /          └────────────┬─────────────┘
  enterprise)                 │ credential
                              ▼
                 ┌──────────────────────────┐
                 │        AI AGENT          │
                 │  (ElizaOS / LangGraph /  │
                 │   Vercel AI SDK / ...)   │
                 └────────────┬─────────────┘
                              │ @arsene/core
                   ┌──────────┼──────────────┐
                   ▼          ▼              ▼
           ┌──────────┐  ┌──────────┐  ┌──────────┐
           │ SERRURE  │  │  OMBRE   │  │   x402   │
           │ (policy) │◄─┤ (private │──│ merchant │
           │          │  │   pool)  │  │          │
           └──────────┘  └──────────┘  └──────────┘
             ▲ CPI from Ombre::settle before any lamports move.
             If Serrure rejects, the whole tx unwinds.`} />

      <h2 className="font-serif text-2xl text-cream mt-10 mb-3">Programs</h2>

      <h3 className="font-serif italic text-xl text-cream mt-5 mb-2">masque</h3>
      <p>
        Identity and attestation registry. One PDA per (principal, agent) pair at seeds <code>[b"masque", principal, agent_pubkey]</code>. Stores the credential, expiration, revocation state, action count, and reputation. All instructions: <code>issue</code>, <code>attest</code>, <code>revoke</code>, <code>rotate_scope</code>.
      </p>

      <h3 className="font-serif italic text-xl text-cream mt-5 mb-2">serrure</h3>
      <p>
        On-chain policy engine. One PDA per (principal, agent) pair at seeds <code>[b"serrure", principal, agent]</code>. Enforces per-tx max, sliding-window rate limit, daily cap, lifetime cap, merchant merkle-root allowlist, and principal-controlled circuit breaker. Instructions: <code>create</code>, <code>update</code>, <code>pause</code>, <code>unpause</code>, <code>check</code>.
      </p>
      <Callout type="info">
        <code>check</code> is the hot path. Ombre CPIs into it before settlement. The check and the transfer live in the same Solana transaction — there is no window in which a bad payment can escape.
      </Callout>

      <h3 className="font-serif italic text-xl text-cream mt-5 mb-2">ombre</h3>
      <p>
        Private payment pool. Agents deposit under stealth commitments (<code>H(viewing_key || amount || nonce)</code>). Settlement releases funds to a merchant <em>only</em> after <code>serrure::check</code> clears. The reference implementation uses simple commitments; production uses Light Protocol compressed accounts and ZK proofs of valid decommitment. Instructions: <code>init_pool</code>, <code>deposit</code>, <code>settle</code>.
      </p>

      <h2 className="font-serif text-2xl text-cream mt-10 mb-3">CPI composition</h2>
      <p>The core Ombre → Serrure CPI looks like this on-chain:</p>
      <CodeBlock lang="rust" filename="programs/ombre/src/lib.rs" code={`pub fn settle<'info>(
    ctx: Context<'_, '_, '_, 'info, Settle<'info>>,
    amount_lamports: u64,
    merchant: Pubkey,
    x402_descriptor_hash: [u8; 32],
    serrure_merkle_proof: Vec<[u8; 32]>,
) -> Result<()> {
    // --- CPI into Serrure BEFORE any lamports move. --- //
    let cpi_program = ctx.accounts.serrure_program.to_account_info();
    let cpi_accounts = serrure::cpi::accounts::CheckPolicy {
        serrure: ctx.accounts.serrure.to_account_info(),
        agent:   ctx.accounts.agent.to_account_info(),
    };
    serrure::cpi::check(
        CpiContext::new(cpi_program, cpi_accounts),
        amount_lamports, merchant, serrure_merkle_proof,
    )?;
    // Serrure cleared — safe to move money. Any failure above
    // unwinds the whole transaction, vault balance unchanged.

    **ctx.accounts.vault.to_account_info().try_borrow_mut_lamports()? -= amount_lamports;
    **ctx.accounts.merchant_account.try_borrow_mut_lamports()? += amount_lamports;
    // ...
}`} />

      <h2 className="font-serif text-2xl text-cream mt-10 mb-3">Account layout summary</h2>
      <div className="not-prose my-5 rounded-xl border border-white/[0.08] overflow-hidden text-sm">
        <table className="w-full">
          <thead className="bg-white/[0.03]">
            <tr className="font-mono text-[11px] uppercase tracking-wider text-smoke">
              <th className="text-left px-4 py-2.5">Account</th>
              <th className="text-left px-4 py-2.5">Seeds</th>
              <th className="text-left px-4 py-2.5">Owner</th>
            </tr>
          </thead>
          <tbody className="text-cream/90">
            <Row account="Masque" seeds='["masque", principal, agent]' owner="principal" />
            <Row account="Serrure" seeds='["serrure", principal, agent]' owner="principal" />
            <Row account="Pool" seeds='["ombre", "pool"]' owner="protocol DAO" />
            <Row account="Vault" seeds='["ombre", "vault"]' owner="pool PDA" />
            <Row account="Note" seeds='["note", commitment]' owner="agent / depositor" />
          </tbody>
        </table>
      </div>

      <Callout type="tip">
        The separation between Masque and Serrure is deliberate. An agent can have many Serrures (one per venue/use case) all bound to the same Masque. Revoking the Masque instantly invalidates all of them.
      </Callout>
    </>
  );
}

function Row({ account, seeds, owner }: { account: string; seeds: string; owner: string }) {
  return (
    <tr className="border-t border-white/[0.05]">
      <td className="px-4 py-2.5 font-serif italic">{account}</td>
      <td className="px-4 py-2.5 font-mono text-xs text-smoke">{seeds}</td>
      <td className="px-4 py-2.5 text-sm">{owner}</td>
    </tr>
  );
}
