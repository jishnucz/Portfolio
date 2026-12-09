import { useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import Icon from './ui/Icon';
import Tag from './ui/Tag';
import Button from './ui/Button';

/**
 * Large, data-driven project card.
 *
 * The visual half is derived from the project's own data rather than a stock
 * screenshot: prediction targets for the ML project, the adaptive question
 * flow for VitaGuide, the role split for LearnArena.
 */
export default function ProjectCard({ project, index, onOpenCaseStudy }) {
  const prefersReduced = useReducedMotion();
  const cardRef = useRef(null);

  // Cursor-following spotlight, applied through CSS variables so React never
  // re-renders on pointer move.
  const handlePointerMove = (event) => {
    if (prefersReduced || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    cardRef.current.style.setProperty('--spot-x', `${event.clientX - rect.left}px`);
    cardRef.current.style.setProperty('--spot-y', `${event.clientY - rect.top}px`);
  };

  const reversed = index % 2 === 1;

  return (
    <motion.article
      ref={cardRef}
      onPointerMove={handlePointerMove}
      initial={prefersReduced ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className="group relative overflow-hidden rounded-2xl border border-hair bg-panel/50 transition-colors duration-300 hover:border-hair-strong"
    >
      {/* Spotlight */}
      <div
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background:
            'radial-gradient(420px circle at var(--spot-x, 50%) var(--spot-y, 0px), rgba(247,168,35,0.075), transparent 62%)',
        }}
        aria-hidden="true"
      />

      <div
        className={`relative grid gap-8 p-6 sm:p-8 lg:grid-cols-2 lg:gap-12 lg:p-10 ${
          reversed ? 'lg:[&>*:first-child]:order-2' : ''
        }`}
      >
        {/* Copy */}
        <div className="flex min-w-0 flex-col">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-fg-dim">
              {String(index + 1).padStart(2, '0')}
            </span>
            <span className="h-px flex-1 bg-hair" aria-hidden="true" />
            <span className="font-mono text-[0.625rem] text-fg-dim">{project.period}</span>
          </div>

          <div className="mt-5">
            <span className="inline-flex items-center rounded-full border border-accent/25 bg-accent/[0.08] px-2.5 py-1 font-mono text-[0.625rem] tracking-[0.1em] text-accent uppercase">
              {project.badge}
            </span>
          </div>

          <h3 className="mt-4 text-xl font-semibold tracking-tight text-fg sm:text-2xl">
            {project.shortName}
          </h3>

          <p className="mt-3 text-[0.9375rem] leading-relaxed text-fg-muted">
            {project.description}
          </p>

          {project.status && (
            <p className="mt-3 inline-flex items-center gap-2 font-mono text-[0.6875rem] text-fg-dim">
              <span className="h-1.5 w-1.5 rounded-full bg-accent/80" aria-hidden="true" />
              {project.status}
            </p>
          )}

          <div className="mt-5 flex flex-wrap gap-1.5">
            {project.technologies.map((tech) => (
              <Tag key={tech}>{tech}</Tag>
            ))}
          </div>

          {project.disclaimer && (
            <p className="mt-5 flex gap-2.5 rounded-lg border border-hair bg-ink-soft/60 p-3 text-xs leading-relaxed text-fg-dim">
              <Icon name="AlertTriangle" className="mt-px h-3.5 w-3.5 shrink-0 text-accent/70" />
              <span>{project.disclaimer}</span>
            </p>
          )}

          <div className="mt-7 flex flex-wrap items-center gap-3 pt-1">
            <Button variant="outline" size="md" onClick={() => onOpenCaseStudy(project.id)}>
              View Case Study<span className="sr-only">: {project.shortName}</span>
              <Icon
                name="ArrowRight"
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </Button>

            {/* Links render only when they genuinely exist. */}
            {project.links?.map((link) => (
              <Button key={link.href} as="a" href={link.href} target="_blank" rel="noreferrer noopener" variant="ghost" size="md">
                <Icon name={linkIcon[link.kind] ?? 'ExternalLink'} className="h-4 w-4" />
                {link.label}
                <span className="sr-only"> for {project.shortName} (opens in a new tab)</span>
              </Button>
            ))}
          </div>
        </div>

        {/* Visual */}
        <div className="min-w-0">
          <CardVisual project={project} />
        </div>
      </div>
    </motion.article>
  );
}

export const linkIcon = { repo: 'Github', live: 'Globe', pypi: 'Package', docs: 'FileText', paper: 'ScrollText' };

function CardVisual({ project }) {
  if (project.cover) return <CoverVisual project={project} />;
  if (project.accentType === 'ai') return <MlVisual project={project} />;
  if (project.accentType === 'health') return <FlowVisual project={project} />;
  return <RolesVisual project={project} />;
}

const panel =
  'relative h-full overflow-hidden rounded-xl border border-hair bg-ink/50 p-5 backdrop-blur-sm';

/** Real screenshot / figure from the project's own repository. */
function CoverVisual({ project }) {
  return (
    <figure className="relative h-full overflow-hidden rounded-xl border border-hair bg-ink/60">
      <img
        src={project.cover.src}
        alt={project.cover.alt}
        loading="lazy"
        decoding="async"
        className="h-full max-h-80 w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.02] lg:max-h-none"
      />
    </figure>
  );
}

function MlVisual({ project }) {
  return (
    <div className={panel}>
      <div className="grid-backdrop pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />

      <div className="relative">
        <span className="mono-label">Predicts</span>
        <ul className="mt-3 grid grid-cols-2 gap-2">
          {project.predictions.map((prediction) => (
            <li
              key={prediction.name}
              className="flex items-center gap-2.5 rounded-lg border border-hair bg-panel/80 px-3 py-2.5 transition-colors hover:border-accent/30"
            >
              <Icon name={prediction.icon} className="h-4 w-4 shrink-0 text-accent" />
              <span className="text-xs text-fg-muted">{prediction.name}</span>
            </li>
          ))}
        </ul>

        <span className="mono-label mt-6 block">Data sources</span>
        <ul className="mt-3 space-y-1.5">
          {project.dataSources.map((source) => (
            <li
              key={source.name}
              className="flex items-baseline justify-between gap-3 border-b border-hair/70 pb-1.5 last:border-0"
            >
              <span className="font-mono text-xs text-fg">{source.name}</span>
              <span className="text-right text-[0.6875rem] text-fg-dim">{source.note}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function FlowVisual({ project }) {
  const condensed = [project.flow[0], project.flow[2], project.flow[3], project.flow[5]];

  return (
    <div className={panel}>
      <div className="grid-backdrop pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />

      <div className="relative">
        <div className="flex items-baseline justify-between">
          <span className="mono-label">Adaptive flow</span>
          <span className="font-mono text-[0.625rem] text-accent">10+ categories</span>
        </div>

        <ol className="mt-4 space-y-0">
          {condensed.map((step, index) => (
            <li key={step.step}>
              <div className="flex items-center gap-3 rounded-lg border border-hair bg-panel/80 px-3 py-2.5">
                <Icon name={step.icon} className="h-4 w-4 shrink-0 text-accent" />
                <span className="text-xs text-fg-muted">{step.step}</span>
              </div>
              {index < condensed.length - 1 && (
                <span className="ml-[1.4rem] flex h-4 w-px bg-hair-strong" aria-hidden="true" />
              )}
            </li>
          ))}
        </ol>

        <p className="mt-4 text-[0.6875rem] leading-relaxed text-fg-dim">
          Each answer narrows the next question, so irrelevant branches are never asked.
        </p>
      </div>
    </div>
  );
}

function RolesVisual({ project }) {
  return (
    <div className={panel}>
      <div className="grid-backdrop pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />

      <div className="relative">
        <div className="flex items-center justify-between">
          <span className="mono-label">Two role experiences</span>
          <span className="inline-flex items-center gap-1.5 font-mono text-[0.625rem] text-accent">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-pulse-soft rounded-full bg-accent" />
            </span>
            live
          </span>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {project.roles.map((role) => (
            <div
              key={role.role}
              className="rounded-lg border border-hair bg-panel/80 p-3.5 transition-colors hover:border-accent/30"
            >
              <div className="flex items-center gap-2">
                <Icon name={role.icon} className="h-4 w-4 shrink-0 text-accent" />
                <span className="text-xs font-medium text-fg">{role.role}</span>
              </div>
              <ul className="mt-2.5 space-y-1.5">
                {role.items.slice(0, 3).map((item) => (
                  <li key={item} className="flex gap-2 text-[0.6875rem] leading-relaxed text-fg-dim">
                    <span className="mt-1.5 h-px w-2 shrink-0 bg-hair-strong" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {project.realtimeChannels.map((channel) => (
            <Tag key={channel} tone="accent">
              {channel}
            </Tag>
          ))}
        </div>
      </div>
    </div>
  );
}
