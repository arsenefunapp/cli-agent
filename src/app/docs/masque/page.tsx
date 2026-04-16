import CodeBlock from '@/components/docs/CodeBlock';
import Callout from '@/components/docs/Callout';

export const metadata = { title: 'Arsene Docs — Masque' };

export default function MasqueDoc() {
  return (
    <>
      <div className="font-mono text-xs uppercase tracking-[0.25em] text-smoke mb-3">Protocol</div>
      <h1 className="font-serif text-4xl md:text-5xl text-cream mb-2">
        Masque <span className="font-serif italic text-xl md:text-2xl text-cyan-brand align-middle ml-2">the disguise</span>
      </h1>
      <p className="text-smoke font-mono text-xs uppercase tracking-widest mb-6">Identity & attestation</p>

      <p>
        A Masque is the on-chain credential that binds an agent to a principal. It is a PDA, so its existence and state are universally verifiable — any merchant, relayer, or peer agent can check whether a payer's Masque is active without calling any server.
      </p>

      <h2 className="font-serif text-2xl text-cream mt-10 mb-3">Account shape</h2>
      <CodeBlock lang="rust" filename="programs/masque/src/lib.rs" code={`#[account]
pub struct Masque {
    pub principal: Pubkey,          // issuer — 32
    pub agent: Pubkey,              // holder — 32
    pub scope_hash: [u8; 32],       // off-chain scope policy digest
    pub issued_at: i64,
    pub expires_at: i64,
    pub revoked_at: i64,            // 0 = active
    pub revocation_reason: u8,
    pub action_count: u64,
    pub reputation: u32,            // bounded 0..=10_000
    pub last_action_at: i64,
    pub last_action_hash: [u8; 32],
}`} />

      <h2 className="font-serif text-2xl text-cream mt-8 mb-3">Lifecycle</h2>
      <p>Every Masque moves through this graph. The <code>revoked</code> state is terminal — there's no un-revoke. Principals issue a new Masque to rotate keys.</p>
      <CodeBlock lang="txt" code={`          issue
   [ ∅ ] ───────► [ active ]
                      │
             ┌────────┼─────────┐
             │        │         │
           attest   rotate    revoke
           (N×)    scope      (terminal)
             │        │         │
             └────────┘         ▼
                            [ revoked ]`} />

      <h2 className="font-serif text-2xl text-cream mt-8 mb-3">Instructions</h2>

      <h3 className="font-serif italic text-xl text-cream mt-4 mb-2">issue</h3>
      <p>Principal signs. Creates the PDA, sets expiration, initializes reputation to 100.</p>
      <CodeBlock lang="ts" code={`await masque.methods
  .issue(agentPubkey, scopeHash, lifespanSeconds)
  .accounts({ masque: masquePda, principal, systemProgram })
  .rpc();`} />

      <h3 className="font-serif italic text-xl text-cream mt-5 mb-2">attest</h3>
      <p>
        Agent signs. Records a 32-byte action digest and bumps reputation. Fails if the Masque is revoked or expired. The hash is arbitrary: typically the hash of the x402 descriptor that was settled, so the attestation graph indexes directly to real payment events.
      </p>
      <CodeBlock lang="ts" code={`await masque.methods
  .attest(actionHash)
  .accounts({ masque: masquePda, agent })
  .signers([agentKeypair])
  .rpc();`} />

      <h3 className="font-serif italic text-xl text-cream mt-5 mb-2">revoke</h3>
      <p>
        Principal-only. Sets <code>revoked_at = now</code>. From the next slot, every downstream program checks this field and refuses. Reason codes are open-vocabulary (suggested: 1=rotation, 2=compromise, 3=misbehavior, 4=lifecycle end).
      </p>
      <CodeBlock lang="ts" code={`await masque.methods
  .revoke(2) // reason: compromise
  .accounts({ masque: masquePda, principal })
  .rpc();`} />

      <Callout type="warn">
        Revocation is permanent. If the agent is ever repaired and put back to work, issue a fresh Masque under a new agent keypair. This is deliberate — reusing a compromised identity defeats the point.
      </Callout>

      <h2 className="font-serif text-2xl text-cream mt-10 mb-3">Reputation</h2>
      <p>
        Reputation starts at 100 and gains +1 per attested action, capped at 10,000. It's intentionally simple at the protocol level. Sophisticated reputation markets (weighted by merchant category, settlement size, peer attestations) run <em>off-chain</em> on top of the Masque attestation stream — the chain stores the raw integrity signal and lets builders layer what they need.
      </p>

      <h2 className="font-serif text-2xl text-cream mt-8 mb-3">Events emitted</h2>
      <CodeBlock lang="rust" code={`#[event] pub struct MasqueIssued   { principal, agent, expires_at }
#[event] pub struct ActionAttested { agent, action_hash, reputation }
#[event] pub struct MasqueRevoked  { principal, agent, reason, at }`} />
      <p>Helius webhooks or any geyser plugin can surface these in real time to feed downstream reputation or fraud systems.</p>
    </>
  );
}
