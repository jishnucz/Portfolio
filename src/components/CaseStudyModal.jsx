import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useEscapeKey, useFocusTrap, useLockBodyScroll } from '../hooks';
import Icon from './ui/Icon';
import Tag from './ui/Tag';
import StepFlow from './diagrams/StepFlow';
import ArchitectureDiagram from './diagrams/ArchitectureDiagram';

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
          <div
            className="absolute inset-0 bg-ink/85 backdrop-blur-md"
            onClick={onClose}
            aria-hidden="true"
          />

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
            className="relative flex max-h-[92svh] w-full max-w-4xl flex-col overflow-hidden rounded-t-2xl border border-hair-strong bg-panel shadow-2xl sm:max-h-[88svh] sm:rounded-2xl"
          >
            {/* Header */}
            <header className="flex items-start justify-between gap-4 border-b border-hair bg-panel-2/80 p-5 backdrop-blur-xl sm:p-6">
              <div className="min-w-0">
                <span className="inline-flex items-center rounded-full border border-accent/25 bg-accent/[0.08] px-2.5 py-1 font-mono text-[0.625rem] tracking-[0.1em] text-accent uppercase">
                  {project.badge}
                </span>
                <h2
                  id="case-study-title"
                  className="mt-3 text-lg font-semibold tracking-tight text-fg sm:text-2xl"
                >
                  {project.name}
                </h2>
                <p className="mt-1 font-mono text-[0.6875rem] text-fg-dim">{project.period}</p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close case study"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-hair-strong bg-ink/60 text-fg-muted transition-colors hover:border-accent/40 hover:text-fg"
              >
                <Icon name="X" className="h-4.5 w-4.5" />
              </button>
            </header>

            {/* Body */}
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 sm:p-6 lg:p-8">
              <div className="space-y-9">
                <div className="flex flex-wrap gap-1.5">
                  {project.technologies.map((tech) => (
                    <Tag key={tech} tone="accent">
                      {tech}
                    </Tag>
                  ))}
                </div>

                {project.disclaimer && (
                  <p className="flex gap-3 rounded-xl border border-accent/25 bg-accent/[0.05] p-4 text-sm leading-relaxed text-fg-muted">
                    <Icon name="AlertTriangle" className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                    <span>{project.disclaimer}</span>
                  </p>
                )}

                <div className="grid gap-6 sm:grid-cols-2">
                  <Block label="Problem" icon="Search" body={project.problem} />
                  <Block label="Solution" icon="Sparkles" body={project.solution} accent />
                </div>

                {/* Project-specific visualization */}
                {project.pipeline && (
                  <Panel title="ML pipeline" hint="Click a stage, or let it run.">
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

                {project.dataSources && (
                  <Panel title="Data sources">
                    <ul className="grid gap-2 sm:grid-cols-2">
                      {project.dataSources.map((source) => (
                        <li
                          key={source.name}
                          className="rounded-lg border border-hair bg-ink/50 px-3.5 py-3"
                        >
                          <span className="block font-mono text-xs text-fg">{source.name}</span>
                          <span className="mt-0.5 block text-[0.6875rem] text-fg-dim">{source.note}</span>
                        </li>
                      ))}
                    </ul>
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

                <Panel title="Key technical features">
                  <ul className="grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
                    {project.features.map((feature) => (
                      <li key={feature} className="flex gap-2.5 text-sm leading-relaxed text-fg-muted">
                        <Icon name="Check" className="mt-0.5 h-4 w-4 shrink-0 text-accent/70" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </Panel>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Block({ label, icon, body, accent = false }) {
  return (
    <div
      className={`rounded-xl border p-4 sm:p-5 ${
        accent ? 'border-accent/20 bg-accent/[0.04]' : 'border-hair bg-ink/40'
      }`}
    >
      <div className="flex items-center gap-2">
        <Icon name={icon} className={`h-4 w-4 ${accent ? 'text-accent' : 'text-fg-dim'}`} />
        <span className="mono-label">{label}</span>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-fg-muted">{body}</p>
    </div>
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
