import CodeBlock from '@/components/docs/CodeBlock';
import Callout from '@/components/docs/Callout';

export const metadata = { title: 'Arsene Docs — Ombre' };

export default function OmbreDoc() {
  return (
    <>
      <div className="font-mono text-xs uppercase tracking-[0.25em] text-smoke mb-3">Protocol</div>
      <h1 className="font-serif text-4xl md:text-5xl text-cream mb-2">
        Ombre <span className="font-serif italic text-xl md:text-2xl text-pink-brand align-middle ml-2">the shadow</span>
      </h1>
      <p className="text-smoke font-mono text-xs uppercase tracking-widest mb-6">Private payment rails</p>

      <p>
        Ombre wraps x402 with selective disclosure. Agents deposit into a shared pool under stealth commitments. Settlements release funds only after Serrure clears the payment. The public chain sees <em>that</em> a payment happened and that its policy was satisfied — not who paid whom, for how much, or for what.
      </p>

      <Callout type="info">
        The reference implementation in <code>programs/ombre</code> uses simple hash commitments so the code is readable. Production uses <a href="https://lightprotocol.com" className="underline decoration-pink-brand/40">Light Protocol</a> compressed accounts and ZK proofs that the commitment decommits to a valid (recipient, amount) pair. The CPI shape and the Serrure check are identical in both versions.
      </Callout>

      <h2 className="font-serif text-2xl text-cream mt-10 mb-3">Deposit → Settle flow</h2>
      <CodeBlock lang="txt" code={`AGENT / PRINCIPAL                                   PUBLIC CHAIN SEES
─────────────────                                   ─────────────────
1. generate secret:     vkey = rand32()
                        nonce = rand32()
2. commitment =         H(vkey || amount || nonce)  ◄── commitment (opaque)
3. deposit(commitment, amount)                      ◄── amount moves to vault
                                                        commitment recorded

  ... time passes ...                               (agent accumulates notes)

4. decide to pay merchant M for x402 resource
5. serrure_proof = merkle_proof(M, policy.root)
6. settle(commitment, amount, M, x402_hash, proof):
     ├─ CPI serrure.check(amount, M, proof)  ✓  ◄── policy check emits event
     └─ vault ──► merchant_account                 ◄── lamports move (to a
                                                        one-time address, not
                                                        the merchant's "real"
                                                        wallet graph)`} />

      <h2 className="font-serif text-2xl text-cream mt-10 mb-3">Disclosure model</h2>
      <p>There are three views of the same payment:</p>

      <div className="not-prose grid md:grid-cols-3 gap-4 my-5">
        <View title="Public" color="#a8a3b8">
          Sees commitment hash, policy pass, lamport amount leaving the pool. Cannot link sender to receiver. Cannot determine per-agent spend.
        </View>
        <View title="Merchant" color="#22d3ee">
          Receives funds at a one-time address, plus the x402 descriptor hash. Can confirm payment matches their invoice. Cannot trivially link to other payments from the same agent.
        </View>
        <View title="Principal" color="#ec4899">
          Holds view keys. Decrypts every note, reconstructs the full audit trail: which agent paid which merchant, for what, with what policy check outcome.
        </View>
      </div>

      <h2 className="font-serif text-2xl text-cream mt-8 mb-3">View keys</h2>
      <p>
        Principal keys come in two flavors: the <strong>spending key</strong> (signs issuance, revocation, policy updates) and the <strong>view key</strong> (decrypts Ombre notes to reconstruct the ledger). Give the view key to your finance team, your auditor, your bookkeeping agent. Keep the spending key in the hardware wallet.
      </p>

      <h2 className="font-serif text-2xl text-cream mt-8 mb-3">Settle instruction signature</h2>
      <CodeBlock lang="rust" filename="programs/ombre/src/lib.rs" code={`pub fn settle<'info>(
    ctx: Context<'_, '_, '_, 'info, Settle<'info>>,
    amount_lamports: u64,
    merchant: Pubkey,
    x402_descriptor_hash: [u8; 32],
    serrure_merkle_proof: Vec<[u8; 32]>,
) -> Result<()>`} />

      <h2 className="font-serif text-2xl text-cream mt-8 mb-3">Relayers</h2>
      <p>
        To keep agents unlinkable from their own Solana addresses, settlement transactions are submitted by permissionless <em>relayers</em>. Relayers earn a small fee, see only hashes, and are staked on a reputation graph of their own. Agent → Relayer communication is a signed JSON blob over HTTP; the relayer assembles the Solana transaction and pays the base fee.
      </p>

      <Callout type="tip">
        You can run your own relayer for infrastructure independence. The public relayer network is the default for teams that don't want that operational overhead.
      </Callout>
    </>
  );
}

function View({ title, color, children }: { title: string; color: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl p-5 border border-white/[0.08] bg-white/[0.02]">
      <div className="font-mono text-[10px] uppercase tracking-widest" style={{ color }}>
        {title} view
      </div>
      <div className="mt-2 text-sm text-cream/85 leading-relaxed">{children}</div>
    </div>
  );
}
