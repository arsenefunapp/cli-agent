'use client';

import { useEffect, useRef } from 'react';

export interface LogEntry {
  id: string;
  timestamp: number;
  kind: 'settled' | 'rejected' | 'issued' | 'revoked' | 'paused' | 'attested';
  agentName: string;
  publicText: string;  // what the public chain sees (hashes only)
  privateText: string; // what the principal sees via view key
  reason?: string;
}

export default function TransactionLog({
  entries,
  mode,
}: {
  entries: LogEntry[];
  mode: 'public' | 'principal';
}) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [entries.length]);

  return (
    <div
      ref={scrollRef}
      className="h-full overflow-y-auto pr-1 space-y-1.5"
      style={{ maxHeight: '480px' }}
    >
      {entries.length === 0 && (
        <div className="text-smoke text-xs font-mono italic opacity-60 py-8 text-center">
          no activity yet — press Run
        </div>
      )}
      {entries.map((e) => (
        <LogRow key={e.id} entry={e} mode={mode} />
      ))}
    </div>
  );
}

function LogRow({ entry, mode }: { entry: LogEntry; mode: 'public' | 'principal' }) {
  const color =
    entry.kind === 'settled'
      ? 'text-cyan-brand'
      : entry.kind === 'rejected'
      ? 'text-pink-brand'
      : entry.kind === 'revoked' || entry.kind === 'paused'
      ? 'text-burgundy'
      : 'text-smoke';

  const prefix =
    entry.kind === 'settled' ? '→'
    : entry.kind === 'rejected' ? '✕'
    : entry.kind === 'revoked' ? '⛔'
    : entry.kind === 'paused' ? '⏸'
    : entry.kind === 'issued' ? '✓'
    : '·';

  const text = mode === 'public' ? entry.publicText : entry.privateText;
  const time = new Date(entry.timestamp * 1000).toLocaleTimeString('en-US', {
    hour12: false,
    minute: '2-digit',
    second: '2-digit',
  });

  return (
    <div className="grid grid-cols-[auto_auto_1fr] gap-2.5 items-baseline text-xs font-mono py-1 border-b border-white/[0.03]">
      <span className="text-smoke/60 tabular-nums">{time}</span>
      <span className={`${color} w-4 text-center`}>{prefix}</span>
      <span className="text-cream/85 break-all">
        <span className="text-smoke">{entry.agentName} </span>
        {text}
        {entry.reason && mode === 'public' && (
          <span className="text-smoke/50 ml-2">{/* hidden in public */}</span>
        )}
        {entry.reason && mode === 'principal' && (
          <span className="text-pink-brand/80 ml-2">({entry.reason})</span>
        )}
      </span>
    </div>
  );
}
