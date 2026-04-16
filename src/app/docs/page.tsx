import Link from 'next/link';
import Callout from '@/components/docs/Callout';

export const metadata = { title: 'Arsene Docs — Introduction' };

export default function DocsHome() {
  return (
    <>
      <div className="font-mono text-xs uppercase tracking-[0.25em] text-smoke mb-3">
        Introduction
      </div>
      <h1 className="font-serif text-4xl md:text-5xl text-cream leading-tight mb-5">
        Arsene — the trust, privacy and policy layer for{' '}
        <span className="italic text-gradient-brand">autonomous agents</span>.
      </h1>
      <p>
        Arsene is a three-layer Solana protocol plus SDK for AI agents that spend money.
        It gives every agent a <em>Masque</em> (verifiable identity), an <em>Ombre</em>{' '}
        (private payment rail), and a <em>Serrure</em> (on-chain policy guardrail) — through a single TypeScript import.
      </p>

      <h2 className="font-serif text-2xl md:text-3xl text-cream mt-10 mb-3">Why this exists</h2>
      <p>
        Solana handles roughly <strong>65% of all agentic payments</strong> via x402 today, with over{' '}
        <strong>15M AI-driven transactions</strong> on record. But the infrastructure is raw: there's no standard way to attest an agent's identity, payments leak a complete behavioral profile of the principal, and spending limits are written in application code that evaporates at the first prompt injection.
      </p>
      <p>
        Arsene fills all three gaps with a single substrate. Four lines of code in ElizaOS, LangGraph, or the Vercel AI SDK and your agent inherits the full kit.
      </p>

      <Callout type="tip">
        New here? Start with the <Link href="/quickstart" className="underline decoration-pink-brand/40">Quickstart</Link> to wire an agent in 60 seconds, then skim the <Link href="/architecture" className="underline decoration-pink-brand/40">Architecture</Link> page to understand how the three layers compose.
      </Callout>

      <h2 className="font-serif text-2xl md:text-3xl text-cream mt-10 mb-3">The three layers</h2>
      <div className="not-prose grid md:grid-cols-3 gap-4 my-6">
        <LayerCard href="/docs/masque" name="Masque" subtitle="the disguise" role="Identity" accent="#22d3ee" />
        <LayerCard href="/docs/ombre" name="Ombre" subtitle="the shadow" role="Privacy" accent="#ec4899" />
        <LayerCard href="/docs/serrure" name="Serrure" subtitle="the lock" role="Policy" accent="#a855f7" />
      </div>

      <h2 className="font-serif text-2xl md:text-3xl text-cream mt-10 mb-3">Try it, then read it</h2>
      <p>
        The <Link href="/demo" className="underline decoration-pink-brand/40">/demo</Link> page runs the full protocol in-browser — no wallet, no chain, no install. A swarm of five agents transacts live. You can compromise one, revoke its Masque, and watch Serrure block its payments at the protocol layer. It's the same logic the on-chain programs run, simulated deterministically so you can reason about exactly what would happen on devnet.
      </p>

      <h2 className="font-serif text-2xl md:text-3xl text-cream mt-10 mb-3">Status</h2>
      <p>
        Reference implementation for <strong>Colosseum Frontier 2026</strong>. On-chain programs build with Anchor 0.30. The TypeScript SDK ships with a mock mode for local development and tests; the devnet client lands when the programs deploy. Mainnet audit and TGE come post-hackathon.
      </p>
    </>
  );
}

function LayerCard({ href, name, subtitle, role, accent }: {
  href: string; name: string; subtitle: string; role: string; accent: string;
}) {
  return (
    <Link href={href} className="group block rounded-xl p-5 border border-white/[0.08] bg-white/[0.02] hover:border-white/[0.2] transition-colors">
      <div className="font-mono text-[10px] uppercase tracking-widest text-smoke">{role}</div>
      <div className="mt-2 font-serif text-3xl text-cream">{name}</div>
      <div className="font-serif italic text-sm mt-0.5" style={{ color: accent }}>{subtitle}</div>
      <div className="mt-3 font-mono text-[11px] text-smoke group-hover:text-cream transition-colors">
        Read →
      </div>
    </Link>
  );
}
