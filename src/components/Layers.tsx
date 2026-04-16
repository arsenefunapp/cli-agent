const layers = [
  {
    name: 'Masque',
    subtitle: 'the disguise',
    role: 'Identity & Attestation',
    gradient: 'from-cyan-brand to-cyan-brand/30',
    accent: '#22d3ee',
    description:
      'Every agent wears a Masque — a sovereign cryptographic identity anchored on Solana. Principals issue signed credentials defining scope, lifespan, revocation keys. Compromised masks burn on-chain, and every merchant in the network rejects that agent on the next block.',
    bullets: ['Credential issuance', 'Key rotation', 'Network-wide revocation'],
  },
  {
    name: 'Ombre',
    subtitle: 'the shadow',
    role: 'Private Payment Rails',
    gradient: 'from-pink-brand to-pink-brand/30',
    accent: '#ec4899',
    description:
      'The shadow your agent casts. Ombre wraps x402 with selective disclosure — stealth addresses and compressed accounts produce zero-knowledge proofs that payments satisfy policy without publishing sender, receiver, or amount to the public graph.',
    bullets: ['Stealth addresses', 'ZK compliance proofs', 'Principal view keys'],
  },
  {
    name: 'Serrure',
    subtitle: 'the lock',
    role: 'Policy & Guardrails',
    gradient: 'from-violet-brand to-violet-brand/30',
    accent: '#a855f7',
    description:
      'The lock. Serrure is an on-chain policy engine enforcing spending limits, rate limits, allowlists, and circuit breakers at the program level. A compromised agent literally cannot exceed its principal\u2019s rules — the instruction fails before settlement.',
    bullets: ['Spending limits', 'Rate limits & circuit breakers', 'Multi-sig escalation'],
  },
];

export default function Layers() {
  return (
    <section id="protocol" className="relative py-20 md:py-32 px-5 md:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col items-center text-center mb-14 md:mb-20">
          <span className="font-mono text-xs uppercase tracking-[0.25em] text-smoke mb-4">
            — the protocol —
          </span>
          <h2 className="font-serif text-4xl md:text-6xl text-cream leading-tight max-w-3xl">
            A mask, a shadow,{' '}
            <span className="italic text-gradient-brand">and a lock.</span>
          </h2>
          <p className="mt-5 text-smoke max-w-xl text-sm md:text-base leading-relaxed">
            Three primitives. One SDK. Four lines in ElizaOS, LangGraph or the Vercel AI SDK
            and your agent inherits the full kit.
          </p>
        </div>

        <div className="space-y-5 md:space-y-6">
          {layers.map((layer, i) => (
            <div
              key={layer.name}
              className="group relative rounded-2xl overflow-hidden"
            >
              {/* Gradient border */}
              <div
                className={`absolute inset-0 bg-gradient-to-r ${layer.gradient} opacity-30 group-hover:opacity-60 transition-opacity`}
              />
              <div className="relative m-[1px] rounded-2xl bg-velvet/90 backdrop-blur-sm p-6 md:p-10">
                <div className="grid md:grid-cols-[auto_1fr] gap-6 md:gap-12 items-start">
                  {/* Left: number + name */}
                  <div className="md:min-w-[220px]">
                    <div className="font-mono text-xs text-smoke mb-3">
                      {String(i + 1).padStart(2, '0')} — {layer.role}
                    </div>
                    <div className="flex items-baseline gap-3 md:flex-col md:gap-1">
                      <h3 className="font-serif text-4xl md:text-5xl text-cream">
                        {layer.name}
                      </h3>
                      <div className="font-serif italic text-lg md:text-xl" style={{ color: layer.accent }}>
                        {layer.subtitle}
                      </div>
                    </div>
                  </div>

                  {/* Right: description + bullets */}
                  <div>
                    <p className="text-cream/80 text-base md:text-lg leading-relaxed">
                      {layer.description}
                    </p>
                    <div className="mt-5 flex flex-wrap gap-2">
                      {layer.bullets.map((b) => (
                        <span
                          key={b}
                          className="text-xs font-mono uppercase tracking-wider px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.08] text-smoke"
                        >
                          {b}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
