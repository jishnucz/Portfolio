import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useEscapeKey, useFocusTrap, useLockBodyScroll } from '../hooks';
import { site } from '../data/content';
import Icon from './ui/Icon';
import Tag from './ui/Tag';
import StepFlow from './diagrams/StepFlow';
import ArchitectureDiagram from './diagrams/ArchitectureDiagram';
import { linkIcon } from './ProjectCard';

/** Full case study for a project, presented as an accessible modal dialog. */
export default function CaseStudyModal({ project, onClose }) {
  const open = Boolean(project);
  const prefersReduced = useReducedMotion();
  const panelRef = useFocusTrap(open);

  useLockBodyScroll(open);
  useEscapeKey(open, onClose);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReduced ? 0 : 0.22 }}
        >
          <div className="absolute inset-0 bg-ink/85 backdrop-blur-md" onClick={onClose} aria-hidden="true" />

          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="case-study-title"
            tabIndex={-1}
            initial={prefersReduced ? false : { opacity: 0, y: 40, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: 24, scale: 0.99 }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex max-h-[92svh] w-full max-w-5xl flex-col overflow-hidden rounded-t-2xl border border-hair-strong bg-panel shadow-2xl sm:max-h-[90svh] sm:rounded-2xl"
          >
            <header className="flex items-start justify-between gap-4 border-b border-hair bg-panel-2/80 p-5 backdrop-blur-xl sm:p-6">
              <div className="min-w-0">
                <span className="inline-flex items-center rounded-full border border-accent/25 bg-accent/[0.08] px-2.5 py-1 font-mono text-[0.625rem] tracking-[0.1em] text-accent uppercase">
                  {project.badge}
                </span>
                <h2 id="case-study-title" className="mt-3 text-lg font-semibold tracking-tight text-fg sm:text-2xl">
                  {project.name}
                </h2>
                <p className="mt-1 font-mono text-[0.6875rem] text-fg-dim">
                  {project.period}
                  {project.status && <> · {project.status}</>}
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close case study"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-hair-strong bg-ink/60 text-fg-muted transition-colors hover:border-accent/40 hover:text-fg"
              >
                <Icon name="X" className="h-4.5 w-4.5" />
              </button>
            </header>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 sm:p-6 lg:p-8">
              <div className="space-y-10">
                <Actions project={project} />

                <div className="flex flex-wrap gap-1.5">
                  {project.technologies.map((tech) => (
                    <Tag key={tech} tone="accent">{tech}</Tag>
                  ))}
                </div>

                {project.disclaimer && (
                  <p className="flex gap-3 rounded-xl border border-accent/25 bg-accent/[0.05] p-4 text-sm leading-relaxed text-fg-muted">
                    <Icon name="AlertTriangle" className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                    <span>{project.disclaimer}</span>
                  </p>
                )}

                {project.overview && (
                  <p className="max-w-3xl text-base leading-relaxed text-fg">{project.overview}</p>
                )}

                {project.cover && (
                  <figure className="overflow-hidden rounded-xl border border-hair bg-ink/60">
                    <img src={project.cover.src} alt={project.cover.alt} className="w-full" decoding="async" />
                  </figure>
                )}

                <div className="grid gap-4 md:grid-cols-2">
                  <Block label="Problem" icon="Search" body={project.problem} />
                  <Block label="Solution" icon="Sparkles" body={project.solution} accent />
                  {project.motivation && (
                    <div className="md:col-span-2">
                      <Block label="Why it looks like this" icon="Compass" body={project.motivation} />
                    </div>
                  )}
                </div>

                {project.results && (
                  <Panel title="Results" hint="From the project's own published result files">
                    <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      {project.results.map((r) => (
                        <div key={r.label} className="rounded-xl border border-hair bg-ink/50 p-4">
                          <dt className="text-xs leading-snug text-fg-muted">{r.label}</dt>
                          <dd className="mt-2 text-2xl font-semibold tracking-tight text-accent">{r.value}</dd>
                          {r.detail && <dd className="mt-1.5 text-[0.6875rem] leading-relaxed text-fg-dim">{r.detail}</dd>}
                        </div>
                      ))}
                    </dl>
                  </Panel>
                )}

                {project.architecture && (
                  <Panel title="Technical architecture">
                    <ol className="grid gap-2 sm:grid-cols-2">
                      {project.architecture.map((part, i) => (
                        <li key={part.name} className="flex gap-3 rounded-lg border border-hair bg-ink/50 p-3.5">
                          <span className="font-mono text-[0.6875rem] text-accent">{String(i + 1).padStart(2, '0')}</span>
                          <span>
                            <span className="block text-sm font-medium text-fg">{part.name}</span>
                            <span className="mt-0.5 block text-xs leading-relaxed text-fg-muted">{part.detail}</span>
                          </span>
                        </li>
                      ))}
                    </ol>
                  </Panel>
                )}

                {project.pipeline && (
                  <Panel title="Pipeline" hint="Click a stage, or let it run.">
                    <StepFlow steps={project.pipeline} />
                  </Panel>
                )}
                {project.flow && (
                  <Panel title="Questionnaire flow" hint="Click a stage, or let it run.">
                    <StepFlow steps={project.flow} />
                  </Panel>
                )}
                {project.roles && (
                  <Panel title="System architecture">
                    <ArchitectureDiagram channels={project.realtimeChannels} />
                  </Panel>
                )}

                {project.decisions && <List title="Technical decisions" items={project.decisions} icon="GitBranch" />}

                {project.gallery && (
                  <Panel title="Screens & figures">
                    <div className="grid gap-4 sm:grid-cols-2">
                      {project.gallery.map((img) => (
                        <figure key={img.src} className="overflow-hidden rounded-xl border border-hair bg-ink/60">
                          <img src={img.src} alt={img.alt} loading="lazy" decoding="async" className="w-full" />
                          {img.caption && <figcaption className="border-t border-hair px-3 py-2 text-[0.6875rem] text-fg-dim">{img.caption}</figcaption>}
                        </figure>
                      ))}
                    </div>
                  </Panel>
                )}

                {project.roles && (
                  <Panel title="Role experiences">
                    <div className="grid gap-4 sm:grid-cols-2">
                      {project.roles.map((role) => (
                        <div key={role.role} className="rounded-xl border border-hair bg-ink/50 p-4">
                          <div className="flex items-center gap-2.5">
                            <Icon name={role.icon} className="h-4 w-4 text-accent" />
                            <h4 className="text-sm font-medium text-fg">{role.role}</h4>
                          </div>
                          <ul className="mt-3 space-y-2">
                            {role.items.map((item) => (
                              <li key={item} className="flex gap-2.5 text-xs leading-relaxed text-fg-muted">
                                <Icon name="Check" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent/70" />
                                {item}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </Panel>
                )}

                <List title="Key features" items={project.features} icon="Check" />
                {project.limitations && <List title="Known limitations" items={project.limitations} icon="AlertTriangle" />}
                {project.future && <List title="Future improvements" items={project.future} icon="ArrowUpRight" />}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Actions({ project }) {
  const [copied, setCopied] = useState(false);
  const url = `${site.url}/projects/${project.id}`;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked: the URL is already in the address bar */
    }
  };
  const btn =
    'inline-flex min-h-11 items-center gap-2 rounded-full border border-hair-strong bg-ink/60 px-4 text-xs font-medium text-fg-muted transition-colors hover:border-accent/40 hover:text-fg';

  return (
    <div className="flex flex-wrap gap-2">
      {project.links?.map((link) => (
        <a key={link.href} href={link.href} target="_blank" rel="noreferrer noopener" className={btn}>
          <Icon name={linkIcon[link.kind] ?? 'ExternalLink'} className="h-4 w-4" />
          {link.label}
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      ))}
      {project.district && (
        <a href="/world/" className={btn}>
          <Icon name="Map" className="h-4 w-4" />
          See it in the 3D world
        </a>
      )}
      <button type="button" onClick={copy} className={btn}>
        <Icon name={copied ? 'Check' : 'Link2'} className="h-4 w-4" />
        <span aria-live="polite">{copied ? 'Link copied' : 'Copy link'}</span>
      </button>
    </div>
  );
}

function Block({ label, icon, body, accent = false }) {
  return (
    <div className={`h-full rounded-xl border p-4 sm:p-5 ${accent ? 'border-accent/20 bg-accent/[0.04]' : 'border-hair bg-ink/40'}`}>
      <div className="flex items-center gap-2">
        <Icon name={icon} className={`h-4 w-4 ${accent ? 'text-accent' : 'text-fg-dim'}`} />
        <h3 className="mono-label">{label}</h3>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-fg-muted">{body}</p>
    </div>
  );
}

function List({ title, items, icon }) {
  return (
    <Panel title={title}>
      <ul className="grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
        {items.map((item) => (
          <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-fg-muted">
            <Icon name={icon} className="mt-0.5 h-4 w-4 shrink-0 text-accent/70" />
            {item}
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function Panel({ title, hint, children }) {
  return (
    <section>
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-hair pb-3">
        <h3 className="text-sm font-semibold tracking-tight text-fg">{title}</h3>
        {hint && <span className="font-mono text-[0.625rem] text-fg-dim">{hint}</span>}
      </div>
      {children}
    </section>
  );
}
