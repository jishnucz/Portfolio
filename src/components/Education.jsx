import { motion, useReducedMotion } from 'framer-motion';
import { education } from '../data/content';
import Section, { SectionHeading } from './ui/Section';
import Icon from './ui/Icon';

export default function Education() {
  const prefersReduced = useReducedMotion();

  return (
    <Section id="education" className="bg-ink-soft/40">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-hair-strong to-transparent"
        aria-hidden="true"
      />

      <SectionHeading id="education" eyebrow="Education" title="Academic background." />

      <div className="relative mt-12 lg:mt-16">
        <div
          className="absolute left-[19px] top-3 bottom-3 w-px bg-gradient-to-b from-accent/40 via-hair-strong to-transparent"
          aria-hidden="true"
        />

        <ol className="space-y-6">
          {education.map((entry, index) => (
            <motion.li
              key={entry.id}
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 0.55, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="relative pl-14"
            >
              <span className="absolute left-0 top-1 flex h-10 w-10 items-center justify-center rounded-full border border-hair-strong bg-panel text-accent">
                <Icon name={entry.icon} className="h-[1.15rem] w-[1.15rem]" />
              </span>

              <div className="rounded-xl border border-hair bg-panel/50 p-5 transition-colors duration-300 hover:border-hair-strong sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
                  <div className="min-w-0">
                    <h3 className="text-base font-semibold tracking-tight text-fg sm:text-lg">
                      {entry.degree}
                    </h3>
                    <p className="mt-1 text-sm text-accent">{entry.institution}</p>
                  </div>

                  <span className="shrink-0 rounded-full border border-hair bg-ink-soft/70 px-3 py-1 font-mono text-[0.6875rem] text-fg-muted">
                    {entry.period}
                  </span>
                </div>

                <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-fg-dim">
                  <Icon name="MapPin" className="h-3.5 w-3.5" />
                  {entry.location}
                </p>
              </div>
            </motion.li>
          ))}
        </ol>
      </div>
    </Section>
  );
}
