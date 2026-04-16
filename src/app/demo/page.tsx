'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Navbar from '@/components/Navbar';
import InteractiveBackground from '@/components/InteractiveBackground';
import AgentCard from '@/components/demo/AgentCard';
import TransactionLog, { LogEntry } from '@/components/demo/TransactionLog';
import {
  ArseneAgent,
  protocolStore,
  randomPubkey,
  ProtocolEvent,
  PolicyParams,
} from '@/lib/arsene-sdk';

// ---------- scenario setup ----------

const MERCHANTS = [
  { name: 'Helius RPC', key: randomPubkey() },
  { name: 'Jina AI', key: randomPubkey() },
  { name: 'Browserbase', key: randomPubkey() },
  { name: 'Exa Search', key: randomPubkey() },
  { name: 'Modal Labs', key: randomPubkey() },
];

function makePolicy(tier: 'tight' | 'standard' | 'loose'): PolicyParams {
  const scale = tier === 'tight' ? 1n : tier === 'standard' ? 3n : 10n;
  return {
    maxPerTxLamports: 5_000_000n * scale,        // 0.005 – 0.05 SOL
    maxPerDayLamports: 50_000_000n * scale,       // 0.05 – 0.5 SOL
    maxTotalLamports: 0n,                         // unlimited lifetime
    maxPerWindow: tier === 'tight' ? 3 : tier === 'standard' ? 8 : 20,
    windowSeconds: 10,
    merchantsRoot: '0x0000000000000000000000000000000000000000000000000000000000000000',
  };
}

const AGENT_NAMES = [
  { name: 'Margot', tier: 'standard' as const },
  { name: 'Cyprien', tier: 'tight' as const },
  { name: 'Hélène', tier: 'loose' as const },
  { name: 'Vincent', tier: 'standard' as const },
  { name: 'Odette', tier: 'tight' as const },
];

// ---------- page ----------

export default function DemoPage() {
  const [agents, setAgents] = useState<ArseneAgent[]>([]);
  const [log, setLog] = useState<LogEntry[]>([]);
  const [busyIds, setBusyIds] = useState<Set<string>>(new Set());
  const [running, setRunning] = useState(false);
  const [viewMode, setViewMode] = useState<'public' | 'principal'>('public');
  const [compromisedIds, setCompromisedIds] = useState<Set<string>>(new Set());
  const [, forceRerender] = useState(0);
  const tickRef = useRef<number | null>(null);

  // Boot: create principal + 5 agents
  useEffect(() => {
    protocolStore.reset();
    const principalKey = randomPubkey();
    const created = AGENT_NAMES.map(
      (a) =>
        new ArseneAgent({
          principal: principalKey,
          name: a.name,
          policy: makePolicy(a.tier),
          lifespanSeconds: 60 * 60 * 24 * 30,
        })
    );
    setAgents(created);
    // initial issue log
    setLog(
      created
        .slice()
        .reverse()
        .map(
          (a): LogEntry => ({
            id: 'init-' + a.pubkey,
            timestamp: Math.floor(Date.now() / 1000),
            kind: 'issued',
            agentName: a.name,
            publicText: 'masque issued — credential hash recorded',
            privateText: `masque issued · lifespan 30d · policy=${AGENT_NAMES.find((x) => x.name === a.name)?.tier}`,
          })
        )
    );

    // Subscribe to protocol events → log entries
    const unsub = protocolStore.subscribe((evt: ProtocolEvent) => {
      const nameOf = (pub: string) =>
        created.find((a) => a.pubkey === pub)?.name ?? pub.slice(0, 8);

      const entry: LogEntry | null = (() => {
        const t = Math.floor(Date.now() / 1000);
        const id = crypto.randomUUID ? crypto.randomUUID() : Math.random().toString();
        switch (evt.type) {
          case 'payment:settled':
            return {
              id, timestamp: t, kind: 'settled', agentName: nameOf(evt.agent),
              publicText: `commitment 0x${evt.txId.slice(0, 8)}… settled via Ombre`,
              privateText: `paid ${formatSol(evt.amount)} SOL · tx ${evt.txId}`,
            };
          case 'payment:rejected':
            return {
              id, timestamp: t, kind: 'rejected', agentName: nameOf(evt.agent),
              publicText: 'attempted settlement rejected',
              privateText: 'serrure rejected payment',
              reason: evt.reason,
            };
          case 'masque:revoked':
            return {
              id, timestamp: t, kind: 'revoked', agentName: nameOf(evt.agent),
              publicText: 'masque revoked — network-wide rejection active',
              privateText: `principal burned mask (reason=${evt.reason})`,
            };
          case 'policy:paused':
            return {
              id, timestamp: t, kind: 'paused', agentName: nameOf(evt.agent),
              publicText: 'serrure circuit breaker tripped',
              privateText: 'principal paused Serrure',
            };
          default:
            return null;
        }
      })();
      if (entry) setLog((l) => [entry, ...l].slice(0, 200));
      forceRerender((n) => n + 1);
    });
    return () => {
      unsub();
      if (tickRef.current) window.clearInterval(tickRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Traffic loop
  useEffect(() => {
    if (!running) return;
    tickRef.current = window.setInterval(() => {
      // Pick a random non-revoked agent and make a random payment
      const pool = agents.filter((a) => a.masque?.revokedAt === 0);
      if (pool.length === 0) return;
      const agent = pool[Math.floor(Math.random() * pool.length)];
      const merchant = MERCHANTS[Math.floor(Math.random() * MERCHANTS.length)];

      // Compromised agents try to drain: pick a big random amount
      const compromised = compromisedIds.has(agent.pubkey);
      const amount = compromised
        ? BigInt(Math.floor(Math.random() * 500_000_000) + 100_000_000) // 0.1–0.6 SOL
        : BigInt(Math.floor(Math.random() * 8_000_000) + 500_000);       // 0.0005–0.0085 SOL

      setBusyIds((s) => new Set(s).add(agent.pubkey));
      agent.pay(merchant.key, amount, `${merchant.name}`).then(() => {
        setBusyIds((s) => {
          const n = new Set(s);
          n.delete(agent.pubkey);
          return n;
        });
      });
    }, 500);
    return () => {
      if (tickRef.current) window.clearInterval(tickRef.current);
    };
  }, [running, agents, compromisedIds]);

  const stats = useMemo(() => {
    const settled = log.filter((l) => l.kind === 'settled').length;
    const rejected = log.filter((l) => l.kind === 'rejected').length;
    const total = settled + rejected;
    const blockRate = total > 0 ? Math.round((rejected / total) * 100) : 0;
    return { settled, rejected, blockRate };
  }, [log]);

  const handleCompromise = (a: ArseneAgent) => {
    a.compromise();
    setCompromisedIds((s) => new Set(s).add(a.pubkey));
  };
  const handleRevoke = (a: ArseneAgent) => {
    a.revoke(2);
    forceRerender((n) => n + 1);
  };

  return (
    <main className="relative min-h-screen overflow-hidden">
      <InteractiveBackground />
      <div className="relative z-10">
        <Navbar />
        <section className="px-5 md:px-8 pt-10 md:pt-14 pb-20">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col items-center text-center mb-10 md:mb-14">
              <span className="font-mono text-xs uppercase tracking-[0.25em] text-smoke mb-3">
                — the demo —
              </span>
              <h1 className="font-serif text-4xl md:text-6xl text-cream leading-tight max-w-3xl">
                A swarm of 5 agents.{' '}
                <span className="italic text-gradient-brand">One of them is lying.</span>
              </h1>
              <p className="mt-5 max-w-2xl text-smoke text-sm md:text-base leading-relaxed">
                Every agent has a Masque, a Serrure, and an Ombre vault. Press Run to start traffic.
                Compromise an agent and watch Serrure reject its attacks at the protocol level.
                Nothing here talks to Solana — it's a live in-browser simulation of the exact logic
                the on-chain programs run.
              </p>
            </div>

            {/* Controls */}
            <div className="flex flex-wrap items-center justify-center gap-3 mb-8">
              <button
                onClick={() => setRunning((r) => !r)}
                className={`px-4 py-2 rounded-lg font-mono text-xs uppercase tracking-wider transition-all ${
                  running
                    ? 'bg-burgundy/20 border border-burgundy/40 text-cream'
                    : 'bg-gradient-brand text-ink font-semibold'
                }`}
              >
                {running ? '■ Pause' : '▶ Run'}
              </button>
              <button
                onClick={() => setLog([])}
                className="px-4 py-2 rounded-lg border border-white/10 text-smoke hover:text-cream hover:border-white/25 font-mono text-xs uppercase tracking-wider transition-all"
              >
                Clear log
              </button>
              <div className="ml-2 flex rounded-lg border border-white/10 overflow-hidden">
                <button
                  onClick={() => setViewMode('public')}
                  className={`px-3 py-2 font-mono text-xs uppercase tracking-wider transition-colors ${
                    viewMode === 'public' ? 'bg-white/10 text-cream' : 'text-smoke hover:text-cream'
                  }`}
                >
                  Public explorer
                </button>
                <button
                  onClick={() => setViewMode('principal')}
                  className={`px-3 py-2 font-mono text-xs uppercase tracking-wider transition-colors ${
                    viewMode === 'principal' ? 'bg-white/10 text-cream' : 'text-smoke hover:text-cream'
                  }`}
                >
                  Principal view
                </button>
              </div>
            </div>

            {/* Stat row */}
            <div className="grid grid-cols-3 gap-3 md:gap-4 max-w-xl mx-auto mb-10">
              <MiniStat label="Settled" value={stats.settled} color="cyan" />
              <MiniStat label="Rejected" value={stats.rejected} color="pink" />
              <MiniStat label="Block rate" value={`${stats.blockRate}%`} color="violet" />
            </div>

            {/* Main grid: agent swarm + log */}
            <div className="grid lg:grid-cols-[1fr_440px] gap-6 md:gap-8">
              {/* Agents */}
              <div>
                <div className="font-mono text-xs uppercase tracking-widest text-smoke mb-3">
                  Agent swarm
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-3">
                  {agents.map((a) => (
                    <AgentCard
                      key={a.pubkey}
                      agent={a}
                      busy={busyIds.has(a.pubkey)}
                      compromised={compromisedIds.has(a.pubkey)}
                      onCompromise={() => handleCompromise(a)}
                      onRevoke={() => handleRevoke(a)}
                    />
                  ))}
                </div>
              </div>

              {/* Log */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="font-mono text-xs uppercase tracking-widest text-smoke">
                    {viewMode === 'public' ? 'Public explorer' : 'Principal dashboard'}
                  </div>
                  <div className="font-mono text-[10px] text-smoke/60">
                    {viewMode === 'public' ? 'hashes only' : 'view key unlocked'}
                  </div>
                </div>
                <div className="rounded-xl border border-white/[0.08] bg-black/40 p-4">
                  <TransactionLog entries={log} mode={viewMode} />
                </div>
              </div>
            </div>

            {/* Cheat sheet */}
            <div className="mt-10 grid md:grid-cols-3 gap-4 max-w-5xl mx-auto">
              <CheatCard
                title="Try this first"
                body="Press Run. Watch agents make legitimate payments — Serrure checks every one and lets them through. Traffic hums along."
              />
              <CheatCard
                title="Then compromise an agent"
                body="Click 'Compromise' on any card. That agent will start attempting large unauthorized payments. Serrure rejects them at the policy layer — money never moves."
              />
              <CheatCard
                title="Escalate: burn the mask"
                body="Click 'Burn mask' to revoke. The agent is now rejected network-wide. Switch to Principal view to see the full audit trail the public chain can't."
              />
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

function MiniStat({
  label,
  value,
  color,
}: {
  label: string;
  value: number | string;
  color: 'cyan' | 'pink' | 'violet';
}) {
  const c = {
    cyan: 'text-cyan-brand',
    pink: 'text-pink-brand',
    violet: 'text-violet-brand',
  }[color];
  return (
    <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 md:p-4 text-center">
      <div className={`font-serif text-2xl md:text-3xl ${c} tabular-nums`}>{value}</div>
      <div className="font-mono text-[10px] uppercase tracking-widest text-smoke mt-1">{label}</div>
    </div>
  );
}

function CheatCard({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-xl p-4 md:p-5 border border-white/[0.06] bg-white/[0.02]">
      <div className="font-serif italic text-lg text-cream mb-1.5">{title}</div>
      <div className="text-sm text-smoke leading-relaxed">{body}</div>
    </div>
  );
}

function formatSol(lamports: bigint): string {
  const sol = Number(lamports) / 1_000_000_000;
  return sol.toFixed(4);
}
