import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { skillGroups } from '../data/content';
import Section, { SectionHeading } from './ui/Section';
import { RevealGroup, RevealItem } from './ui/Reveal';
import Icon from './ui/Icon';

export default function Skills() {
  return (
    <Section id="skills" className="bg-ink-soft/40">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-hair-strong to-transparent"
        aria-hidden="true"
      />

      <SectionHeading
        id="skills"
        eyebrow="Technical Skills"
        title="The toolkit — and where each piece was actually used."
        description="No percentage bars. Hover or tap any skill to see the work it came from."
      />

      <RevealGroup
        className="mt-14 grid gap-4 sm:grid-cols-2 lg:mt-16 lg:grid-cols-3"
        stagger={0.06}
      >
        {skillGroups.map((group) => (
          <RevealItem key={group.id}>
            <SkillGroupCard group={group} />
          </RevealItem>
        ))}
      </RevealGroup>
    </Section>
  );
}

function SkillGroupCard({ group }) {
  const [activeName, setActiveName] = useState(group.skills[0].name);
  const prefersReduced = useReducedMotion();
  const activeSkill = group.skills.find((skill) => skill.name === activeName) ?? group.skills[0];

  return (
    <div className="flex h-full flex-col rounded-2xl border border-hair bg-panel/50 p-5 transition-colors duration-300 hover:border-hair-strong">
      <div className="flex items-center gap-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-hair bg-ink-soft text-accent">
          <Icon name={group.icon} className="h-4 w-4" />
        </span>
        <h3 className="text-sm font-semibold tracking-tight text-fg">{group.title}</h3>
      </div>

      <ul className="mt-4 flex flex-wrap gap-1.5">
        {group.skills.map((skill) => {
          const isActive = skill.name === activeSkill.name;

          return (
            <li key={skill.name}>
              <button
                type="button"
                onMouseEnter={() => setActiveName(skill.name)}
                onFocus={() => setActiveName(skill.name)}
                onClick={() => setActiveName(skill.name)}
                aria-pressed={isActive}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-all duration-200 ${
                  isActive
                    ? 'border-accent/40 bg-accent/10 text-accent-soft'
                    : 'border-hair bg-ink-soft/60 text-fg-muted hover:border-hair-strong hover:text-fg'
                }`}
              >
                {skill.name}
              </button>
            </li>
          );
        })}
      </ul>

      {/* Context panel — fixed footprint so hovering never shifts the grid. */}
      <div className="mt-4 flex min-h-[6.25rem] flex-1 items-start rounded-xl border border-hair bg-ink/50 p-3.5">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={activeSkill.name}
            initial={prefersReduced ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="text-xs leading-relaxed text-fg-dim"
          >
            <span className="font-mono text-accent/90">{activeSkill.name}</span>
            <span className="mx-1.5 text-hair-strong">—</span>
            {activeSkill.context}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}
