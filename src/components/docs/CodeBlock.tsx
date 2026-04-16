'use client';

import { useState } from 'react';

export default function CodeBlock({
  code,
  lang = 'ts',
  filename,
}: {
  code: string;
  lang?: string;
  filename?: string;
}) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  };

  return (
    <div className="relative group rounded-xl border border-white/[0.08] bg-black/40 overflow-hidden my-5">
      {(filename || lang) && (
        <div className="flex items-center justify-between px-4 py-2 border-b border-white/[0.06] bg-white/[0.02]">
          <div className="font-mono text-xs text-smoke">
            {filename ?? lang}
          </div>
          <button
            onClick={copy}
            className="font-mono text-[10px] uppercase tracking-wider text-smoke hover:text-cream transition-colors"
          >
            {copied ? '✓ copied' : 'copy'}
          </button>
        </div>
      )}
      <pre className="overflow-x-auto p-4 md:p-5 text-sm leading-relaxed font-mono text-cream/90">
        <code>{code}</code>
      </pre>
    </div>
  );
}
