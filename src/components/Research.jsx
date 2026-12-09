import { research, certifications, researchInterests } from '../data/content';
import Section, { SectionHeading } from './ui/Section';
import Reveal, { RevealGroup, RevealItem } from './ui/Reveal';
import Icon from './ui/Icon';

export default function Research() {
  return (
    <Section id="research">
      <SectionHeading
        id="research"
        eyebrow="Research & Publications"
        title="Published, presented, and reproducible."
      />

      <RevealGroup className="mt-12 grid gap-4 lg:mt-14 lg:grid-cols-3" stagger={0.08}>
        {research.map((paper) => (
          <RevealItem key={paper.id}>
            <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-hair bg-panel/50 p-6 transition-colors duration-300 hover:border-accent/30">
              <div
                className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full opacity-[0.07] blur-2xl transition-opacity duration-500 group-hover:opacity-[0.14]"
                style={{ background: 'radial-gradient(circle, var(--color-accent), transparent 70%)' }}
                aria-hidden="true"
              />

              <div className="relative flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/[0.08] px-3 py-1.5 font-mono text-[0.625rem] tracking-[0.12em] text-accent uppercase">
                  <Icon name="ScrollText" className="h-3.5 w-3.5" />
                  Research
                </span>
                <span className="font-mono text-xs text-fg-dim">{paper.year}</span>
              </div>

              <h3 className="relative mt-5 text-lg font-semibold tracking-tight text-fg">
                {paper.venue}
              </h3>

              {paper.title && (
                <p className="relative mt-2 text-[0.9375rem] leading-snug text-fg">&ldquo;{paper.title}&rdquo;</p>
              )}

              <p className="relative mt-2.5 flex-1 text-sm leading-relaxed text-fg-muted">
                {paper.description}
              </p>

              {paper.host && (
                <p className="relative mt-3 inline-flex items-center gap-1.5 text-xs text-fg-dim">
                  <Icon name="MapPin" className="h-3.5 w-3.5" />
                  {paper.host}
                </p>
              )}

              {paper.link && (
                <a
                  href={paper.link}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="relative mt-5 inline-flex w-fit items-center gap-2 rounded-full border border-hair-strong bg-ink-soft/70 px-4 py-2 text-xs font-medium text-fg-muted transition-colors hover:border-accent/40 hover:text-fg"
                >
                  <Icon name="ExternalLink" className="h-3.5 w-3.5" />
                  {paper.linkLabel ?? 'View publication'}
                </a>
              )}
            </article>
          </RevealItem>
        ))}
      </RevealGroup>

      <div className="mt-12">
        <h3 className="mono-label text-accent">Research interests</h3>
        <ul className="mt-4 flex flex-wrap gap-2">
          {researchInterests.map((interest) => (
            <li key={interest} className="rounded-full border border-hair-strong bg-panel/50 px-3.5 py-1.5 text-xs text-fg-muted">
              {interest}
            </li>
          ))}
        </ul>
      </div>

      {/* Certifications */}
      <div className="mt-16 lg:mt-20">
        <Reveal className="mb-6 flex items-center gap-3">
          <span className="h-px w-8 bg-accent/60" aria-hidden="true" />
          <h3 className="mono-label text-accent">Certifications</h3>
        </Reveal>

        <RevealGroup className="grid gap-4 sm:grid-cols-2" stagger={0.08}>
          {certifications.map((certification) => (
            <RevealItem key={certification.id}>
              <div className="flex h-full items-center gap-4 rounded-xl border border-hair bg-panel/50 p-5 transition-colors duration-300 hover:border-hair-strong">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-hair bg-ink-soft text-accent">
                  <Icon name={certification.icon} className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <h4 className="text-sm font-medium text-fg">{certification.name}</h4>
                  <p className="mt-0.5 font-mono text-[0.6875rem] text-fg-dim">
                    {certification.issuer}
                  </p>
                </div>
              </div>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </Section>
  );
}
