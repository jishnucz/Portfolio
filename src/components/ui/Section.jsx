import Reveal from './Reveal';

/**
 * Standard section shell: consistent vertical rhythm, an anchor target that
 * accounts for the sticky navbar, and a semantic <section> with an
 * accessible name derived from the heading.
 */
export default function Section({ id, children, className = '', containerClassName = '', ...rest }) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className={`relative scroll-mt-24 py-20 sm:py-24 lg:py-32 ${className}`}
      {...rest}
    >
      <div className={`container-page ${containerClassName}`}>{children}</div>
    </section>
  );
}

export function SectionHeading({
  id,
  eyebrow,
  title,
  description,
  align = 'left',
  className = '',
}) {
  const centered = align === 'center';

  return (
    <Reveal className={`${centered ? 'mx-auto max-w-2xl text-center' : 'max-w-3xl'} ${className}`}>
      {eyebrow && (
        <div
          className={`mb-4 flex items-center gap-3 ${centered ? 'justify-center' : ''}`}
        >
          <span className="h-px w-8 bg-accent/60" aria-hidden="true" />
          <span className="mono-label text-accent">{eyebrow}</span>
        </div>
      )}

      <h2
        id={id ? `${id}-heading` : undefined}
        className="text-3xl font-semibold tracking-tight text-fg sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]"
      >
        {title}
      </h2>

      {description && (
        <p className="mt-5 text-base leading-relaxed text-fg-muted sm:text-lg">{description}</p>
      )}
    </Reveal>
  );
}
