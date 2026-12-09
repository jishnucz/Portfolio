import { venture, projects } from '../data/content';
import Section, { SectionHeading } from './ui/Section';
import Icon from './ui/Icon';
import ErpEcosystem from './demos/ErpEcosystem';

export default function Venture() {
  const erp = projects.find((p) => p.id === 'college-erp');
  return (
    <Section id="venture">
      <SectionHeading
        id="venture"
        eyebrow={`${venture.role} · ${venture.location}`}
        title={venture.name}
        description={venture.summary}
      />

      <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <h3 className="mono-label text-accent">Services</h3>
          <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {venture.services.map((s) => (
              <li key={s.name} className="rounded-xl border border-hair bg-panel/50 p-4">
                <Icon name={s.icon} className="h-4.5 w-4.5 text-accent" />
                <p className="mt-2.5 text-sm font-medium text-fg">{s.name}</p>
                <p className="mt-1 text-xs leading-relaxed text-fg-muted">{s.detail}</p>
              </li>
            ))}
          </ul>
          <div className="mt-5 flex flex-wrap gap-2">
            <a href={venture.url} target="_blank" rel="noreferrer noopener" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-hair-strong px-4 text-xs font-medium text-fg-muted hover:border-accent/40 hover:text-fg">
              <Icon name="Globe" className="h-4 w-4" /> cometcode.in <span className="sr-only">(opens in a new tab)</span>
            </a>
            <a href={venture.linkedin} target="_blank" rel="noreferrer noopener" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-hair-strong px-4 text-xs font-medium text-fg-muted hover:border-accent/40 hover:text-fg">
              <Icon name="Linkedin" className="h-4 w-4" /> Company page <span className="sr-only">(opens in a new tab)</span>
            </a>
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="mono-label text-accent">Engineering project · {erp.shortName}</h3>
            <a href={`/projects/${erp.id}`} className="text-xs text-fg-muted underline decoration-hair-strong underline-offset-4 hover:text-fg">Read the case study</a>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-fg-muted">
            Ten role portals on one data model. Pick a workflow to see which roles it passes through.
          </p>
          <div className="mt-4">
            <ErpEcosystem />
          </div>
        </div>
      </div>
    </Section>
  );
}
