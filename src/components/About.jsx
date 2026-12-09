import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { about } from '../data/content';
import Section, { SectionHeading } from './ui/Section';
import Reveal, { RevealGroup, RevealItem } from './ui/Reveal';
import Icon from './ui/Icon';
import Tag from './ui/Tag';

export default function About() {
  const [activeId, setActiveId] = useState(about.builds[0].id);
  const prefersReduced = useReducedMotion();

  return (
    <Section id="about">
      <SectionHeading
        id="about"
        eyebrow="About"
        title="Engineering across the whole stack — data, models, and the interface."
      />

      <div className="mt-14 grid gap-12 lg:mt-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-16">
        {/* Left: introduction */}
        <div>
          <div className="space-y-5">
            {about.paragraphs.map((paragraph, index) => (
              <Reveal
                as="p"
                key={paragraph.slice(0, 24)}
                delay={index * 0.08}
                className={`leading-relaxed ${
                  index === 0 ? 'text-lg text-fg sm:text-xl' : 'text-base text-fg-muted'
                }`}
              >
                {paragraph}
              </Reveal>
            ))}
          </div>

          <RevealGroup as="dl" className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-hair bg-hair">
            {about.facts.map((fact) => (
              <RevealItem key={fact.label} className="bg-panel p-4 sm:p-5">
                <dt className="mono-label">{fact.label}</dt>
                <dd className="mt-1.5 text-sm font-medium text-fg">{fact.value}</dd>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>

        {/* Right: what I build */}
        <div>
          <Reveal className="mono-label mb-5 block">What I Build</Reveal>

          <RevealGroup className="space-y-3" stagger={0.07}>
            {about.builds.map((build) => {
              const isActive = activeId === build.id;

              return (
                <RevealItem key={build.id}>
                  <button
                    type="button"
                    onClick={() => setActiveId(isActive ? null : build.id)}
                    onMouseEnter={() => setActiveId(build.id)}
                    onFocus={() => setActiveId(build.id)}
                    aria-expanded={isActive}
                    className={`group w-full overflow-hidden rounded-xl border p-5 text-left transition-all duration-300 ${
                      isActive
                        ? 'border-accent/30 bg-panel-2/80 shadow-[0_16px_44px_-32px_rgba(247,168,35,0.55)]'
                        : 'border-hair bg-panel/50 hover:border-hair-strong hover:bg-panel'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition-colors duration-300 ${
                          isActive
                            ? 'border-accent/35 bg-accent/10 text-accent'
                            : 'border-hair bg-ink-soft text-fg-muted group-hover:text-fg'
                        }`}
                      >
                        <Icon name={build.icon} className="h-[1.15rem] w-[1.15rem]" />
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-3">
                          <h3 className="text-[0.9375rem] font-semibold text-fg">{build.title}</h3>
                          <Icon
                            name="ChevronDown"
                            className={`h-4 w-4 shrink-0 text-fg-dim transition-transform duration-300 ${
                              isActive ? 'rotate-180 text-accent' : ''
                            }`}
                          />
                        </div>

                        <p className="mt-1.5 text-sm leading-relaxed text-fg-muted">{build.summary}</p>

                        <AnimatePresence initial={false}>
                          {isActive && (
                            <motion.div
                              initial={prefersReduced ? false : { height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={prefersReduced ? undefined : { height: 0, opacity: 0 }}
                              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                              className="overflow-hidden"
                            >
                              <p className="mt-3.5 border-t border-hair pt-3.5 text-sm leading-relaxed text-fg-dim">
                                {build.detail}
                              </p>
                              <div className="mt-3 flex flex-wrap gap-1.5">
                                {build.tags.map((tag) => (
                                  <Tag key={tag} tone="accent">
                                    {tag}
                                  </Tag>
                                ))}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  </button>
                </RevealItem>
              );
            })}
          </RevealGroup>
        </div>
      </div>
    </Section>
  );
}
