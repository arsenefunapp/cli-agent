import CodeBlock from '@/components/docs/CodeBlock';
import Callout from '@/components/docs/Callout';
import Link from 'next/link';

export const metadata = { title: 'Arsene Docs — Quickstart' };

export default function Quickstart() {
  return (
    <>
      <div className="font-mono text-xs uppercase tracking-[0.25em] text-smoke mb-3">Start</div>
      <h1 className="font-serif text-4xl md:text-5xl text-cream mb-5">Quickstart</h1>
      <p>
        Wire an Arsene-protected agent in 60 seconds. This example uses the mock runtime, so it runs anywhere a Node environment does — no Solana validator, no funded wallet.
      </p>

      <h2 className="font-serif text-2xl text-cream mt-10 mb-3">1. Install</h2>
      <CodeBlock lang="bash" code={`npm install @arsene/core`} />

      <h2 className="font-serif text-2xl text-cream mt-8 mb-3">2. Issue a credential to your agent</h2>
      <p>Every agent needs a Masque. The principal signs the issuance; the credential binds identity, scope, and lifespan.</p>
      <CodeBlock filename="agent.ts" lang="ts" code={`import { ArseneAgent } from '@arsene/core';

const agent = new ArseneAgent({
  principal: myWallet.publicKey.toBase58(),
  name: 'margot',
  policy: {
    maxPerTxLamports:    5_000_000n,    // 0.005 SOL per tx
    maxPerDayLamports:  50_000_000n,    // 0.05  SOL per day
    maxTotalLamports:            0n,    // no lifetime cap
    maxPerWindow:   8,
    windowSeconds: 10,
    merchantsRoot: '0x' + '00'.repeat(32), // allow any
  },
});`} />

      <h2 className="font-serif text-2xl text-cream mt-8 mb-3">3. Make a payment</h2>
      <p>
        Every call to <code>.pay()</code> runs through Serrure first. If the policy rejects, the payment never leaves the Ombre vault and you get back a structured rejection.
      </p>
      <CodeBlock filename="agent.ts" lang="ts" code={`const result = await agent.pay(
  'HeLiusRpcMerchantPubkeyHere111111111111111',
  2_500_000n,   // 0.0025 SOL
  'RPC credits'
);

if (result.status === 'settled') {
  console.log('settled', result.txId);
} else {
  console.warn('blocked by Serrure:', result.reason);
}`} />

      <Callout type="tip">
        The public chain only sees <code>result.publicCommitment</code> — a hash. The principal sees the full note (merchant, amount, memo) through their view key.
      </Callout>

      <h2 className="font-serif text-2xl text-cream mt-8 mb-3">4. Handle compromise</h2>
      <p>When something goes wrong — prompt injection, key leak, runaway behavior — the principal revokes the Masque. Every merchant, relayer, and other agent on the network rejects that agent on the next block.</p>
      <CodeBlock filename="principal.ts" lang="ts" code={`// Runtime anomaly detector flags unusual activity:
if (detector.score(agent) > 0.9) {
  agent.pause();     // trip the circuit breaker — reversible
}

// Human-in-the-loop confirms the breach:
agent.revoke(2);     // burn the Masque — permanent`} />

      <h2 className="font-serif text-2xl text-cream mt-10 mb-3">What's next</h2>
      <ul>
        <li>Read the <Link href="/docs/architecture" className="underline decoration-pink-brand/40">architecture</Link> page to see how the three programs compose via CPI.</li>
        <li>Explore the individual layers — <Link href="/docs/masque" className="underline decoration-pink-brand/40">Masque</Link>, <Link href="/docs/ombre" className="underline decoration-pink-brand/40">Ombre</Link>, <Link href="/docs/serrure" className="underline decoration-pink-brand/40">Serrure</Link>.</li>
        <li>Run the in-browser <Link href="/demo" className="underline decoration-pink-brand/40">demo</Link> to see a compromised agent get blocked in real time.</li>
      </ul>
    </>
  );
}
