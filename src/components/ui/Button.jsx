const base =
  'group relative inline-flex items-center justify-center gap-2 rounded-full text-sm font-medium ' +
  'transition-[transform,background-color,border-color,color,box-shadow] duration-200 ease-out ' +
  'active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 select-none';

const variants = {
  // Solid accent — reserved for the single most important action in a view.
  primary:
    'bg-accent text-ink-soft font-semibold hover:bg-accent-soft shadow-[0_1px_0_0_rgba(255,255,255,0.18)_inset,0_8px_24px_-12px_rgba(229,169,60,0.7)] hover:shadow-[0_1px_0_0_rgba(255,255,255,0.22)_inset,0_10px_30px_-10px_rgba(229,169,60,0.75)]',
  // Bordered — the default for secondary actions.
  outline:
    'border border-hair-strong bg-panel/60 text-fg hover:border-accent/45 hover:bg-panel-2 hover:text-fg',
  // Quiet — for tertiary/inline actions.
  ghost: 'text-fg-muted hover:text-fg hover:bg-panel-2/70',
};

const sizes = {
  sm: 'h-9 px-4 text-[0.8125rem]',
  md: 'h-11 px-5',
  lg: 'h-12 px-6 sm:h-[3.25rem] sm:px-7 sm:text-[0.9375rem]',
};

/**
 * One button surface for links and buttons alike, so a CTA looks identical
 * whether it navigates, downloads, or opens a dialog.
 */
export default function Button({
  as,
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...rest
}) {
  const Tag = as ?? (rest.href ? 'a' : 'button');
  const classes = `${base} ${variants[variant] ?? variants.primary} ${sizes[size] ?? sizes.md} ${className}`;

  if (Tag === 'button' && rest.type === undefined) rest.type = 'button';

  return (
    <Tag className={classes} {...rest}>
      {children}
    </Tag>
  );
}
