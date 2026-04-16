import CodeBlock from '@/components/docs/CodeBlock';
import Callout from '@/components/docs/Callout';

export const metadata = { title: 'Arsene Docs — SDK' };

export default function SdkDoc() {
  return (
    <>
      <div className="font-mono text-xs uppercase tracking-[0.25em] text-smoke mb-3">SDK</div>
      <h1 className="font-serif text-4xl md:text-5xl text-cream mb-5">
        <span className="italic">@arsene/core</span>
      </h1>
      <p>
        The TypeScript SDK wraps the three Anchor programs behind one ergonomic class. It ships with two runtimes: a <strong>mock</strong> mode (in-memory, deterministic, no chain) for tests and local dev, and a <strong>chain</strong> mode (Anchor + wallet adapter) for devnet and mainnet.
      </p>

      <Callout type="info">
        The mock and chain modes expose the identical interface. You write your agent once; swap the import when you're ready to leave devnet.
      </Callout>

      <h2 className="font-serif text-2xl text-cream mt-10 mb-3">ArseneAgent</h2>
      <p>The primary entry point. Construct one per agent you control.</p>

      <CodeBlock lang="ts" filename="@arsene/core" code={`export class ArseneAgent {
  readonly pubkey: string;
  readonly name: string;
  readonly principal: string;

  constructor(config: AgentConfig);

  pay(to: string, amountLamports: bigint, note?: string): Promise<PaymentResult>;

  compromise(): void;      // demo/testing helper
  isCompromised(): boolean;

  revoke(reason?: number): void;
  pause(): void;

  get masque(): MasqueCredential | null;
  get policy(): SerrurePolicy | null;
}`} />

      <h2 className="font-serif text-2xl text-cream mt-10 mb-3">AgentConfig</h2>
      <CodeBlock lang="ts" code={`interface AgentConfig {
  principal: string;              // base58 pubkey of the human/DAO
  name?: string;
  scopeHash?: \`0x\${string}\`;      // default: random
  lifespanSeconds?: number;       // default: 30 days
  policy: PolicyParams;           // required — see Serrure docs
}`} />

      <h2 className="font-serif text-2xl text-cream mt-10 mb-3">PaymentResult</h2>
      <p>Every <code>pay()</code> returns a discriminated union. Handle both branches explicitly.</p>
      <CodeBlock lang="ts" code={`type PaymentResult =
  | {
      status: 'settled';
      txId: string;
      publicCommitment: \`0x\${string}\`;
      timestamp: number;
    }
  | {
      status: 'rejected';
      reason: RejectionReason;
      message: string;
      timestamp: number;
    };

type RejectionReason =
  | 'revoked' | 'expired' | 'paused'
  | 'exceeds_per_tx' | 'rate_limited'
  | 'daily_cap' | 'total_cap'
  | 'merchant_not_allowed';`} />

      <h2 className="font-serif text-2xl text-cream mt-10 mb-3">Protocol events</h2>
      <p>
        The protocol store exposes an event bus. Subscribe to watch credential lifecycle, policy checks, and settlements. Useful for dashboards, alerting, and anomaly detection.
      </p>
      <CodeBlock lang="ts" code={`import { protocolStore } from '@arsene/core';

const unsub = protocolStore.subscribe((evt) => {
  switch (evt.type) {
    case 'payment:settled':   /* … */ break;
    case 'payment:rejected':  /* … */ break;
    case 'masque:revoked':    /* page the on-call */ break;
    case 'policy:paused':     /* … */ break;
    case 'policy:check':      /* evt.passed, evt.reason? */ break;
    case 'masque:attested':   /* evt.reputation */ break;
    case 'masque:issued':     /* … */ break;
    case 'policy:created':    /* … */ break;
  }
});

// later: unsub();`} />

      <h2 className="font-serif text-2xl text-cream mt-10 mb-3">Framework adapters</h2>
      <p>Thin wrappers that hand an <code>ArseneAgent</code> instance to the framework's payment hook.</p>

      <h3 className="font-serif italic text-xl text-cream mt-5 mb-2">ElizaOS</h3>
      <CodeBlock lang="ts" code={`import { arsenePlugin } from '@arsene/eliza';

const runtime = new AgentRuntime({
  plugins: [arsenePlugin({ principal, policy: standardPolicy })],
  // ...
});`} />

      <h3 className="font-serif italic text-xl text-cream mt-5 mb-2">LangGraph</h3>
      <CodeBlock lang="ts" code={`import { withArsene } from '@arsene/langgraph';

const graph = withArsene(baseGraph, {
  principal,
  policy: enterprisePolicy,
  onRejection: async (reason) => {
    await notifyPrincipal(reason);
  },
});`} />

      <h3 className="font-serif italic text-xl text-cream mt-5 mb-2">Vercel AI SDK</h3>
      <CodeBlock lang="ts" code={`import { arseneTool } from '@arsene/ai-sdk';

const result = await generateText({
  model: openai('gpt-4o'),
  tools: {
    pay: arseneTool({ agent }),    // agent.pay behind a tool-use interface
  },
});`} />

      <h2 className="font-serif text-2xl text-cream mt-10 mb-3">Mock vs. chain</h2>
      <p>
        In mock mode, all state lives in a singleton Map. Tests get deterministic ordering. Demos run in any browser. In chain mode, reads go through Helius-indexed accounts, writes go through the wallet adapter's <code>signTransaction</code>. The <code>.pay()</code> signature is identical; you swap <code>from '@arsene/core/mock'</code> for <code>from '@arsene/core/solana'</code>.
      </p>

      <Callout type="tip">
        Every integration test in the reference implementation runs against the mock. CI is fast, parallel, and doesn't need a validator.
      </Callout>
    </>
  );
}
