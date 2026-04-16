'use client';

import type { ArseneAgent } from '@/lib/arsene-sdk';

export default function AgentCard({
  agent,
  busy,
  compromised,
  onCompromise,
  onRevoke,
}: {
  agent: ArseneAgent;
  busy: boolean;
  compromised: boolean;
  onCompromise: () => void;
  onRevoke: () => void;
}) {
  const m = agent.masque;
  const p = agent.policy;
  const revoked = m?.revokedAt !== 0;
  const paused = p?.paused ?? false;

  const status = revoked ? 'REVOKED' : paused ? 'PAUSED' : compromised ? 'COMPROMISED' : 'ACTIVE';
  const statusColor = revoked || paused
    ? 'text-burgundy border-burgundy/30'
    : compromised
    ? 'text-pink-brand border-pink-brand/40'
    : 'text-cyan-brand border-cyan-brand/30';

  return (
    <div
      className={`relative p-4 md:p-5 rounded-xl bg-white/[0.02] border transition-all
        ${revoked ? 'border-burgundy/30 opacity-70' : 'border-white/[0.08]'}
        ${busy ? 'ring-1 ring-cyan-brand/30' : ''}`}
    >
      {/* Status pill */}
      <div className="flex items-center justify-between mb-3">
        <div className="font-serif italic text-lg text-cream">{agent.name}</div>
        <span className={`font-mono text-[9px] uppercase tracking-widest px-2 py-0.5 rounded border ${statusColor}`}>
          {status}
        </span>
      </div>

      {/* Agent key */}
      <div className="font-mono text-[10px] text-smoke truncate mb-3" title={agent.pubkey}>
        {agent.pubkey.slice(0, 16)}…
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2 text-xs">
        <Stat label="Rep" value={m?.reputation ?? 0} />
        <Stat label="Actions" value={m?.actionCount ?? 0} />
        <Stat label="Day SOL" value={formatSol(p?.spentDay ?? 0n)} />
      </div>

      {/* Actions */}
      <div className="mt-4 flex gap-2">
        <button
          onClick={onCompromise}
          disabled={compromised || revoked}
          className="flex-1 text-[10px] font-mono uppercase tracking-wider px-2 py-1.5 rounded border border-pink-brand/30 text-pink-brand hover:bg-pink-brand/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          {compromised ? 'Hijacked' : 'Compromise'}
        </button>
        <button
          onClick={onRevoke}
          disabled={revoked}
          className="flex-1 text-[10px] font-mono uppercase tracking-wider px-2 py-1.5 rounded border border-white/15 text-smoke hover:text-cream hover:border-white/30 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          Burn mask
        </button>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="bg-white/[0.02] rounded-md px-2 py-1.5 border border-white/[0.05]">
      <div className="text-[9px] font-mono uppercase text-smoke">{label}</div>
      <div className="text-sm text-cream tabular-nums">{value}</div>
    </div>
  );
}

function formatSol(lamports: bigint): string {
  const sol = Number(lamports) / 1_000_000_000;
  if (sol === 0) return '0';
  if (sol < 0.01) return sol.toFixed(4);
  return sol.toFixed(2);
}
