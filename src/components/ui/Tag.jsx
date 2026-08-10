/** Small technology / category chip used across projects and experience. */
export default function Tag({ children, tone = 'default', className = '' }) {
  const tones = {
    default: 'border-hair bg-panel-2/70 text-fg-muted',
    accent: 'border-accent/30 bg-accent/10 text-accent-soft',
    ghost: 'border-transparent bg-white/[0.04] text-fg-dim',
  };

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2.5 py-1 font-mono text-[0.6875rem] tracking-wide whitespace-nowrap ${
        tones[tone] ?? tones.default
      } ${className}`}
    >
      {children}
    </span>
  );
}
