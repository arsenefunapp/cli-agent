export default function Stats() {
  const stats = [
    { value: '65%', label: 'of agentic payments route through Solana via x402' },
    { value: '15M+', label: 'AI-driven transactions recorded to date' },
    { value: '0', label: 'unified trust + privacy + policy substrate — until now' },
  ];

  return (
    <section className="relative py-16 md:py-24 px-5 md:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-4">
          {stats.map((s, i) => (
            <div
              key={i}
              className="relative p-6 md:p-8 rounded-2xl bg-white/[0.02] border border-white/[0.06] hover:border-white/[0.12] transition-colors"
            >
              <div className="font-serif text-5xl md:text-6xl text-gradient-brand">
                {s.value}
              </div>
              <div className="mt-3 text-sm md:text-base text-smoke leading-relaxed max-w-xs">
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
