import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { experience } from '../data/content';
import Section, { SectionHeading } from './ui/Section';
import Reveal from './ui/Reveal';
import Icon from './ui/Icon';
import Tag from './ui/Tag';

export default function Experience() {
  return (
    <Section id="experience" className="bg-ink-soft/40">
      {/* Section top hairline */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-hair-strong to-transparent"
        aria-hidden="true"
      />

      <SectionHeading
        id="experience"
        eyebrow="Experience"
        title="Where I've shipped."
        description="Two internships, both hands-on: one rebuilding a financial tool used by aerospace finance stakeholders, one shipping production MERN modules for clients."
      />

      <div className="relative mt-14 lg:mt-20">
        {/* Timeline rail */}
        <div
          className="absolute left-[15px] top-2 bottom-2 w-px bg-gradient-to-b from-accent/45 via-hair-strong to-transparent sm:left-[19px]"
          aria-hidden="true"
        />

        <ol className="space-y-10 sm:space-y-14">
          {experience.map((role, index) => (
            <TimelineItem key={role.id} role={role} index={index} />
          ))}
        </ol>
      </div>
    </Section>
  );
}

function TimelineItem({ role, index }) {
  const [expanded, setExpanded] = useState(role.featured);
  const prefersReduced = useReducedMotion();
  const detailsId = `${role.id}-details`;

  return (
    <li className="relative pl-11 sm:pl-16">
      {/* Node */}
      <Reveal
        delay={index * 0.05}
        y={0}
        className="absolute left-0 top-1.5 flex h-8 w-8 items-center justify-center sm:h-10 sm:w-10"
      >
        <span
          className={`flex h-full w-full items-center justify-center rounded-full border backdrop-blur-sm ${
            role.featured ? 'border-accent/45 bg-accent/10' : 'border-hair-strong bg-panel'
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              role.featured ? 'bg-accent' : 'bg-fg-dim'
            } ${role.featured && !prefersReduced ? 'animate-pulse-soft' : ''}`}
          />
        </span>
      </Reveal>

      {/* amount 0 — these cards are far taller than a phone viewport. */}
      <Reveal delay={index * 0.06 + 0.05} amount={0}>
        <article
          className={`overflow-hidden rounded-2xl border transition-colors duration-300 ${
            role.featured
              ? 'border-accent/25 bg-gradient-to-b from-panel-2 to-panel shadow-[0_28px_70px_-52px_rgba(247,168,35,0.65)]'
              : 'border-hair bg-panel/60 hover:border-hair-strong'
          }`}
        >
          <div className="p-5 sm:p-7 lg:p-8">
            {/* Header */}
            <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
              <div className="min-w-0">
                {role.featured && (
                  <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent/10 px-2.5 py-1 font-mono text-[0.625rem] tracking-[0.12em] text-accent uppercase">
                    <Icon name="Sparkles" className="h-3 w-3" />
                    Most recent
                  </span>
                )}

                <h3 className="text-xl font-semibold tracking-tight text-fg sm:text-2xl">
                  {role.company}
                </h3>
                <p className="mt-1 text-[0.9375rem] text-accent">{role.role}</p>

                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-fg-dim">
                  <span className="inline-flex items-center gap-1.5">
                    <Icon name="Calendar" className="h-3.5 w-3.5" />
                    {role.period}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Icon name="MapPin" className="h-3.5 w-3.5" />
                    {role.location}
                  </span>
                </div>
              </div>

              {/* Metric card */}
              {role.metric && (
                <div className="relative w-full overflow-hidden rounded-xl border border-accent/25 bg-ink/60 px-5 py-4 text-center sm:w-auto sm:shrink-0">
                  <div
                    className="pointer-events-none absolute inset-0 opacity-[0.18]"
                    style={{
                      background:
                        'radial-gradient(circle at 50% 0%, var(--color-accent) 0%, transparent 70%)',
                    }}
                    aria-hidden="true"
                  />
                  <div className="relative">
                    <MetricValue value={role.metric.value} />
                    <div className="mt-0.5 text-[0.6875rem] font-medium text-fg-muted">
                      {role.metric.label}
                    </div>
                    <div className="mt-1 font-mono text-[0.625rem] text-fg-dim">
                      {role.metric.detail}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Summary */}
            <p className="mt-5 max-w-3xl text-[0.9375rem] leading-relaxed text-fg-muted">
              {role.summary}
            </p>

            {role.scopeNote && (
              <p className="mt-3 flex max-w-3xl gap-2 text-xs leading-relaxed text-fg-dim">
                <Icon name="ShieldCheck" className="mt-px h-3.5 w-3.5 shrink-0 text-accent/70" />
                {role.scopeNote}
              </p>
            )}

            {/* Stack */}
            <div className="mt-5 flex flex-wrap gap-1.5">
              {role.stack.map((tech) => (
                <Tag key={tech} tone={role.featured ? 'accent' : 'default'}>
                  {tech}
                </Tag>
              ))}
            </div>

            {/* Expand toggle */}
            <button
              type="button"
              onClick={() => setExpanded((open) => !open)}
              aria-expanded={expanded}
              aria-controls={detailsId}
              className="group mt-6 inline-flex items-center gap-2 rounded-full border border-hair bg-ink-soft/70 px-4 py-2 text-xs font-medium text-fg-muted transition-colors hover:border-accent/35 hover:text-fg"
            >
              {expanded ? 'Hide details' : 'What I worked on'}
              <Icon
                name="ChevronDown"
                className={`h-3.5 w-3.5 transition-transform duration-300 ${expanded ? 'rotate-180' : ''}`}
              />
            </button>
          </div>

          {/* Expandable body */}
          <AnimatePresence initial={false}>
            {expanded && (
              <motion.div
                id={detailsId}
                initial={prefersReduced ? false : { height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={prefersReduced ? undefined : { height: 0, opacity: 0 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <div className="border-t border-hair bg-ink/35 p-5 sm:p-7 lg:p-8">
                  <ul className="space-y-4">
                    {role.highlights.map((highlight) => (
                      <li key={highlight.slice(0, 32)} className="flex gap-3">
                        <span
                          className="mt-[0.55rem] h-1 w-1 shrink-0 rounded-full bg-accent/70"
                          aria-hidden="true"
                        />
                        <p className="text-sm leading-relaxed text-fg-muted">{highlight}</p>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-7">
                    <h4 className="mono-label mb-3.5">Built with / worked on</h4>
                    <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                      {role.capabilities.map((capability) => (
                        <li
                          key={capability.label}
                          className="flex items-center gap-2.5 rounded-lg border border-hair bg-panel/70 px-3 py-2.5 text-xs text-fg-muted transition-colors hover:border-hair-strong hover:text-fg"
                        >
                          <Icon name={capability.icon} className="h-4 w-4 shrink-0 text-accent/80" />
                          <span className="leading-snug">{capability.label}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </article>
      </Reveal>
    </li>
  );
}

/** Counts the metric up once it scrolls into view. */
function MetricValue({ value }) {
  const prefersReduced = useReducedMotion();
  const numeric = parseInt(value, 10);
  const suffix = value.replace(/[\d]/g, '');
  const [display, setDisplay] = useState(prefersReduced ? numeric : 0);

  return (
    <motion.div
      className="text-3xl font-semibold tracking-tight text-accent sm:text-4xl"
      onViewportEnter={() => {
        if (prefersReduced || display === numeric) return;

        const duration = 900;
        const start = performance.now();

        const tick = (now) => {
          const progress = Math.min((now - start) / duration, 1);
          // easeOutCubic
          const eased = 1 - Math.pow(1 - progress, 3);
          setDisplay(Math.round(eased * numeric));
          if (progress < 1) requestAnimationFrame(tick);
        };

        requestAnimationFrame(tick);
      }}
      viewport={{ once: true, amount: 0.6 }}
    >
      {display}
      {suffix}
    </motion.div>
  );
}
