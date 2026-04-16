const problems = [
  {
    title: 'Fragmented trust',
    body:
      'No standard way to verify that a wallet signing an x402 payment is actually the agent it claims to be. When an agent is hijacked or prompt-injected, there is no protocol-level way to revoke it.',
  },
  {
    title: 'Privacy collapse',
    body:
      'Every agent action is a glass box. Spending patterns, vendor relationships, operating cadence — all public. For enterprise agents handling treasury or procurement, this is a non-starter.',
  },
  {
    title: 'Policy vacuum',
    body:
      'Spending limits live in application code. One jailbreak, one RPC swap, one malicious MCP server — and the guardrails evaporate. Nothing is enforced at the protocol level.',
  },
];

export default function Problem() {
  return (
    <section id="problem" className="relative py-20 md:py-32 px-5 md:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col items-center text-center mb-14 md:mb-20">
          <span className="font-mono text-xs uppercase tracking-[0.25em] text-smoke mb-4">
            — the problem —
          </span>
          <h2 className="font-serif text-4xl md:text-6xl text-cream leading-tight max-w-3xl">
            Agents are transacting at venture scale on infrastructure{' '}
            <span className="italic text-gradient-brand">built for humans.</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6">
          {problems.map((p, i) => (
            <div
              key={p.title}
              className="group relative p-6 md:p-8 rounded-2xl bg-gradient-to-b from-white/[0.03] to-transparent border border-white/[0.06] hover:border-white/[0.15] transition-colors"
            >
              <div className="font-mono text-xs text-smoke mb-4">
                {String(i + 1).padStart(2, '0')} / 03
              </div>
              <h3 className="font-serif text-2xl md:text-3xl text-cream mb-3">
                {p.title}
              </h3>
              <p className="text-smoke text-sm md:text-base leading-relaxed">
                {p.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
