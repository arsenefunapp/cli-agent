import Image from 'next/image';

const XIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const GithubIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
  </svg>
);

const CoinIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="9" />
    <path d="M15 9.5a2.5 2.5 0 0 0-5 0v5a2.5 2.5 0 0 0 5 0" />
    <path d="M12 6v1.5M12 16.5V18" />
  </svg>
);

export default function Footer() {
  return (
    <footer id="about" className="relative mt-16 md:mt-24 border-t border-white/[0.06]">
      {/* Gradient hairline on top */}
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-pink-brand/40 to-transparent" />

      <div className="max-w-6xl mx-auto px-5 md:px-8 py-14 md:py-20">
        {/* Closing line */}
        <div className="text-center mb-14 md:mb-20">
          <p className="font-serif italic text-3xl md:text-5xl text-cream leading-tight">
            Your agent, <span className="text-gradient-brand">unwatched.</span>
            <br />
            Your rules, <span className="text-gradient-brand">unbreakable.</span>
          </p>
        </div>

        {/* Main grid */}
        <div className="grid grid-cols-1 md:grid-cols-[1.5fr_1fr_1fr] gap-10 md:gap-12 mb-12 md:mb-16">
          {/* Brand column */}
          <div>
            <a href="#" className="flex items-center gap-2.5 mb-4">
              <div className="relative w-8 h-8">
                <Image src="/logo.png" alt="Arsene" fill sizes="40px" className="object-contain" />
              </div>
              <span className="font-serif italic text-2xl text-cream">arsene</span>
            </a>
            <p className="text-smoke text-sm leading-relaxed max-w-sm">
              The trust, privacy and policy layer for autonomous AI agents on Solana.
              Built for the machines now transacting on our behalf.
            </p>
          </div>

          {/* Protocol column */}
          <div>
            <div className="font-mono text-xs uppercase tracking-widest text-smoke mb-4">
              Protocol
            </div>
            <ul className="space-y-2.5 text-sm">
              <li><a href="#problem" className="text-cream/80 hover:text-cream transition-colors">Problem</a></li>
              <li><a href="#protocol" className="text-cream/80 hover:text-cream transition-colors">Architecture</a></li>
              <li><span className="text-cream/40">Docs <span className="text-[10px] font-mono uppercase ml-1 text-smoke">soon</span></span></li>
              <li><span className="text-cream/40">SDK <span className="text-[10px] font-mono uppercase ml-1 text-smoke">soon</span></span></li>
            </ul>
          </div>

          {/* Community column */}
          <div>
            <div className="font-mono text-xs uppercase tracking-widest text-smoke mb-4">
              Community
            </div>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a href="https://x.com/arsenefun" target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-cream/80 hover:text-cream transition-colors">
                  <XIcon /> <span>Twitter / X</span>
                </a>
              </li>
              <li>
                <a href="https://github.com/arsenefun" target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-cream/80 hover:text-cream transition-colors">
                  <GithubIcon /> <span>GitHub</span>
                </a>
              </li>
              <li>
                <a href="https://gmgn.ai" target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-cream/80 hover:text-cream transition-colors">
                  <CoinIcon /> <span>Buy $ARSENE</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 border-t border-white/[0.06] flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="font-mono text-xs text-smoke">
            © 2026 Arsene · Colosseum Frontier 2026
          </div>
          <div className="font-serif italic text-sm text-smoke/80">
            le masque · l&apos;ombre · la serrure
          </div>
        </div>
      </div>
    </footer>
  );
}
