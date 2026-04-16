export default function Callout({
  type = 'info',
  children,
}: {
  type?: 'info' | 'warn' | 'tip';
  children: React.ReactNode;
}) {
  const styles = {
    info:
      'border-l-cyan-brand/60 bg-cyan-brand/[0.04] text-cream',
    warn:
      'border-l-burgundy bg-burgundy/10 text-cream',
    tip:
      'border-l-violet-brand/60 bg-violet-brand/[0.04] text-cream',
  }[type];

  const label = { info: 'Note', warn: 'Warning', tip: 'Tip' }[type];

  return (
    <div className={`my-5 pl-4 pr-5 py-3 border-l-2 rounded-r ${styles}`}>
      <div className="font-mono text-[10px] uppercase tracking-widest text-smoke mb-1">
        {label}
      </div>
      <div className="text-sm leading-relaxed">{children}</div>
    </div>
  );
}
