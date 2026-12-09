import { lazy, Suspense, useState } from 'react';
import { about, certifications, education, experience, profile, projects, research, timeline, venture } from '../../data/content';
import { districtById, districts } from '../districts';
import { search } from '../../assistant/engine';
import { useEscapeKey, useFocusTrap } from '../../hooks';
import Icon from '../../components/ui/Icon';
import StepFlow from '../../components/diagrams/StepFlow';
import ErpEcosystem from '../../components/demos/ErpEcosystem';
import { linkIcon } from '../../components/ProjectCard';

const NeuralPlayground = lazy(() => import('./NeuralPlayground'));
const TrueGlyphLab = lazy(() => import('./TrueGlyphLab'));
const CropDecision = lazy(() => import('./CropDecision'));
const DetWorkflow = lazy(() => import('./DetWorkflow'));

const P = Object.fromEntries(projects.map((p) => [p.id, p]));

/**
 * Everything a district "contains", as an accessible dialog over the canvas.
 * Nothing here exists only in 3D: it is the same content as the portfolio.
 */
export default function DistrictPanel({ id, onClose, onTravel, onCaseStudy, tour, world }) {
  const d = districtById[id];
  const ref = useFocusTrap(true);
  useEscapeKey(true, onClose);
  const Body = BODIES[id];

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
      <div className="absolute inset-0 bg-ink/55" onClick={onClose} aria-hidden="true" />
      <section
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="district-title"
        tabIndex={-1}
        className="relative flex max-h-[88svh] w-full max-w-3xl flex-col overflow-hidden rounded-t-2xl border border-hair-strong bg-panel shadow-2xl sm:rounded-2xl"
      >
        <header className="flex items-start justify-between gap-3 border-b border-hair p-5">
          <div>
            <p className="font-mono text-[0.6875rem] tracking-[0.14em] uppercase" style={{ color: d.color }}>District {d.letter}</p>
            <h2 id="district-title" className="mt-1 text-xl font-semibold tracking-tight text-fg">{d.name}</h2>
            <p className="mt-0.5 text-sm text-fg-muted">{d.subtitle}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close and return to driving" className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-hair-strong text-fg-muted hover:text-fg">
            <Icon name="X" className="h-4 w-4" />
          </button>
        </header>
        <div className="min-h-0 flex-1 space-y-6 overflow-y-auto p-5">
          <Suspense fallback={<p className="text-sm text-fg-dim">Loading demo…</p>}>
            <Body onTravel={onTravel} onCaseStudy={onCaseStudy} world={world} />
          </Suspense>
        </div>
        {tour && (
          <footer className="flex items-center justify-between gap-3 border-t border-hair p-4">
            <span className="font-mono text-xs text-fg-dim">Guided tour · stop {tour.index + 1} of {tour.total}</span>
            <div className="flex gap-2">
              <button type="button" onClick={tour.end} className="min-h-10 rounded-lg border border-hair-strong px-3 text-sm text-fg-muted">End tour</button>
              {tour.index + 1 < tour.total && (
                <button type="button" onClick={tour.next} className="min-h-10 rounded-lg bg-accent px-4 text-sm font-medium text-ink">Next stop →</button>
              )}
            </div>
          </footer>
        )}
      </section>
    </div>
  );
}

// ---------------------------------------------------------------- pieces
function H({ children }) {
  return <h3 className="mono-label mb-3 border-b border-hair pb-2 text-accent">{children}</h3>;
}

function Links({ items }) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((l) => {
        const ext = /^https?:/.test(l.href);
        return (
          <a key={l.href + l.label} href={l.href} {...(l.download ? { download: '' } : {})} {...(ext ? { target: '_blank', rel: 'noreferrer noopener' } : {})} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-hair-strong px-4 text-xs font-medium text-fg hover:border-accent/50">
            <Icon name={l.icon ?? linkIcon[l.kind] ?? 'ExternalLink'} className="h-4 w-4" />
            {l.label}
            {ext && <span className="sr-only">(opens in a new tab)</span>}
          </a>
        );
      })}
    </div>
  );
}

function ProjectSummary({ id, onCaseStudy }) {
  const p = P[id];
  return (
    <div className="space-y-4">
      <p className="text-[0.9375rem] leading-relaxed text-fg">{p.description}</p>
      {p.status && <p className="font-mono text-xs text-fg-dim">{p.status}</p>}
      {p.disclaimer && <p className="rounded-lg border border-accent/25 bg-accent/5 p-3 text-xs leading-relaxed text-fg-muted">{p.disclaimer}</p>}
      {p.results && (
        <dl className="grid gap-2 sm:grid-cols-2">
          {p.results.slice(0, 4).map((r) => (
            <div key={r.label} className="rounded-lg border border-hair bg-ink/50 p-3">
              <dt className="text-xs text-fg-muted">{r.label}</dt>
              <dd className="mt-1 text-xl font-semibold text-accent">{r.value}</dd>
              {r.detail && <dd className="mt-0.5 text-[0.6875rem] text-fg-dim">{r.detail}</dd>}
            </div>
          ))}
        </dl>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => onCaseStudy(id)} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-4 text-xs font-semibold text-ink">
          <Icon name="FileText" className="h-4 w-4" /> Full case study
        </button>
        <Links items={p.links ?? []} />
      </div>
    </div>
  );
}

function Gallery({ items }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {items.map((g) => (
        <figure key={g.src} className="overflow-hidden rounded-lg border border-hair">
          <img src={g.src} alt={g.alt} loading="lazy" className="w-full" />
          {g.caption && <figcaption className="px-2.5 py-1.5 text-[0.6875rem] text-fg-dim">{g.caption}</figcaption>}
        </figure>
      ))}
    </div>
  );
}

function RetrievalDemo() {
  const [q, setQ] = useState('forecast verification for farmers');
  const results = search(q, 5);
  return (
    <div className="space-y-2">
      <label className="block text-xs text-fg-dim">
        Query
        <input value={q} maxLength={120} onChange={(e) => setQ(e.target.value)} className="mt-1 min-h-11 w-full rounded-lg border border-hair-strong bg-ink/60 px-3 text-sm text-fg" />
      </label>
      <ol className="space-y-1.5" aria-live="polite">
        {results.map((r) => (
          <li key={r.doc.id} className="flex items-center gap-3 text-xs">
            <span className="w-28 shrink-0 truncate text-fg">{r.doc.title}</span>
            <span className="h-2 flex-1 rounded-full bg-ink/60"><span className="block h-2 rounded-full bg-accent" style={{ width: `${Math.min(100, (r.score / (results[0]?.score || 1)) * 100)}%` }} /></span>
            <span className="w-10 text-right font-mono text-fg-dim">{r.score.toFixed(2)}</span>
          </li>
        ))}
        {!results.length && <li className="text-xs text-fg-dim">No document matches — Yuri would refuse rather than guess.</li>}
      </ol>
      <p className="text-xs leading-relaxed text-fg-dim">This is Yuri’s real retrieval step: BM25 ranking over the portfolio’s own content, with synonym expansion. Retrieval first, answer second — the same order TrueGlyph protects in a RAG pipeline.</p>
      <button type="button" onClick={() => window.dispatchEvent(new CustomEvent('yuri:ask', { detail: q }))} className="min-h-10 rounded-lg border border-hair-strong px-3 text-xs text-fg hover:border-accent/50">
        Ask Yuri this question
      </button>
    </div>
  );
}

// ---------------------------------------------------------------- bodies
const ge = experience.find((e) => e.id === 'ge-aerospace');

const BODIES = {
  arrival: ({ onTravel }) => (
    <>
      <div>
        <p className="font-mono text-[0.6875rem] tracking-[0.14em] text-fg-muted uppercase">{profile.title}</p>
        <p className="mt-2 text-2xl font-semibold tracking-tight text-fg">{profile.headline}</p>
        <p className="mt-3 text-sm leading-relaxed text-fg-muted">{about.paragraphs[0]}</p>
        <p className="mt-2 text-sm leading-relaxed text-fg-muted">{about.paragraphs[2]}</p>
      </div>
      <Links
        items={[
          { label: 'Download résumé (PDF)', href: profile.resumePath, download: true, icon: 'Download' },
          { label: profile.email, href: `mailto:${profile.email}`, icon: 'Mail' },
          { label: 'GitHub', href: profile.github, icon: 'Github' },
          { label: 'LinkedIn', href: profile.linkedin, icon: 'Linkedin' },
          { label: 'Professional portfolio', href: '/', icon: 'FileText' },
        ]}
      />
      <div>
        <H>Directions</H>
        <ul className="grid gap-2 sm:grid-cols-2">
          {districts.filter((x) => x.id !== 'arrival').map((x) => (
            <li key={x.id}>
              <button type="button" onClick={() => onTravel(x.id)} className="flex min-h-12 w-full items-center gap-3 rounded-lg border border-hair bg-ink/40 px-3 text-left hover:border-accent/50">
                <span className="font-mono text-xs" style={{ color: x.color }}>{x.letter}</span>
                <span>
                  <span className="block text-sm text-fg">{x.name}</span>
                  <span className="block text-[0.6875rem] text-fg-dim">{x.subtitle}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </>
  ),

  ge: () => (
    <>
      <div>
        <p className="text-sm text-fg-muted">{ge.role} · {ge.location} · {ge.period}</p>
        <p className="mt-2 text-[0.9375rem] leading-relaxed text-fg">{ge.summary}</p>
        <p className="mt-3 inline-flex items-baseline gap-2 rounded-lg border border-accent/30 bg-accent/5 px-3 py-2">
          <span className="text-2xl font-semibold text-accent">{ge.metric.value}</span>
          <span className="text-xs text-fg-muted">{ge.metric.label} · {ge.metric.detail}</span>
        </p>
      </div>
      <div>
        <H>What I did</H>
        <ul className="space-y-2">{ge.highlights.map((h) => <li key={h} className="text-sm leading-relaxed text-fg-muted">• {h}</li>)}</ul>
      </div>
      <div>
        <H>Representative workflow (synthetic)</H>
        <DetWorkflow />
      </div>
      <p className="rounded-lg border border-hair bg-ink/40 p-3 text-xs leading-relaxed text-fg-dim">{ge.scopeNote} The engine model in this hangar is a generic illustration, not a GE design.</p>
    </>
  ),

  ailab: ({ onCaseStudy }) => (
    <>
      <p className="text-sm leading-relaxed text-fg-muted">{about.builds[0].detail} {about.builds[1].detail}</p>
      <div>
        <H>Neural network playground</H>
        <NeuralPlayground />
      </div>
      <div>
        <H>Retrieval, step by step</H>
        <RetrievalDemo />
      </div>
      <div>
        <H>YURI — local-first assistant</H>
        <ProjectSummary id="yuri" onCaseStudy={onCaseStudy} />
      </div>
    </>
  ),

  trueglyph: ({ onCaseStudy }) => (
    <>
      <ProjectSummary id="trueglyph" onCaseStudy={onCaseStudy} />
      <div>
        <H>Try it: check extracted text</H>
        <TrueGlyphLab />
      </div>
    </>
  ),

  cropcast: ({ onCaseStudy }) => (
    <>
      <ProjectSummary id="cropcast" onCaseStudy={onCaseStudy} />
      <div>
        <H>Spray or wait? The decision rule</H>
        <CropDecision />
      </div>
      <div>
        <H>From the paper</H>
        <Gallery items={[{ src: P.cropcast.cover.src, alt: P.cropcast.cover.alt, caption: 'CropCast vs the official IMD district forecast' }, P.cropcast.gallery[2]]} />
      </div>
      <p className="text-xs leading-relaxed text-fg-dim">The audit story: {P.cropcast.motivation}</p>
    </>
  ),

  planco: ({ onCaseStudy, world }) => {
    const [lifted, setLifted] = useState(world?.sites?.planco?.api.isRoofLifted() ?? false);
    return (
      <>
        <ProjectSummary id="planco" onCaseStudy={onCaseStudy} />
        <button
          type="button"
          aria-pressed={lifted}
          onClick={() => {
            world?.sites?.planco?.api.setRoof(lifted ? null : 1);
            setLifted(!lifted);
          }}
          className="min-h-10 rounded-lg border border-hair-strong px-3 text-xs text-fg hover:border-accent/50"
        >
          {lifted ? 'Put the roof back' : 'Lift the roof of the 3D house (exploded view)'}
        </button>
        <div>
          <H>Sketch → plan → checks → 3D (real app output)</H>
          <Gallery items={P.planco.gallery.slice(0, 4)} />
        </div>
        <div>
          <H>Design decisions</H>
          <ul className="space-y-2">{P.planco.decisions.map((x) => <li key={x} className="text-sm text-fg-muted">• {x}</li>)}</ul>
        </div>
      </>
    );
  },

  vitaguide: ({ onCaseStudy }) => (
    <>
      <ProjectSummary id="vitaguide" onCaseStudy={onCaseStudy} />
      <div>
        <H>Adaptive questionnaire</H>
        <StepFlow steps={P.vitaguide.flow} />
      </div>
    </>
  ),

  cometcode: ({ onCaseStudy }) => (
    <>
      <p className="text-sm text-fg-muted">{venture.role} · {venture.location}</p>
      <p className="text-[0.9375rem] leading-relaxed text-fg">{venture.summary}</p>
      <ul className="grid gap-2 sm:grid-cols-3">
        {venture.services.map((s) => (
          <li key={s.name} className="rounded-lg border border-hair bg-ink/40 p-3">
            <Icon name={s.icon} className="h-4 w-4 text-accent" />
            <p className="mt-1.5 text-xs font-medium text-fg">{s.name}</p>
          </li>
        ))}
      </ul>
      <Links items={[{ label: 'cometcode.in', href: venture.url, icon: 'Globe' }]} />
      <div>
        <H>College ERP — how the modules connect</H>
        <ErpEcosystem />
      </div>
      <ProjectSummary id="college-erp" onCaseStudy={onCaseStudy} />
    </>
  ),

  education: () => (
    <>
      <div>
        <H>Education</H>
        <ul className="space-y-3">
          {education.map((e) => (
            <li key={e.id} className="rounded-lg border border-hair bg-ink/40 p-3">
              <p className="text-sm font-medium text-fg">{e.degree}</p>
              <p className="text-xs text-fg-muted">{e.institution}, {e.location} · {e.period} · {e.grade}</p>
              {e.note && <p className="mt-1 text-xs text-fg-dim">{e.note}</p>}
            </li>
          ))}
        </ul>
      </div>
      <div>
        <H>Research</H>
        <ul className="space-y-3">
          {research.map((r) => (
            <li key={r.id} className="text-sm text-fg-muted">
              <span className="text-fg">{r.venue}</span>{r.title && <> — “{r.title}”</>}. {r.description}{' '}
              {r.link && <a href={r.link} target="_blank" rel="noreferrer noopener" className="text-accent underline underline-offset-2">{r.linkLabel}<span className="sr-only"> (opens in a new tab)</span></a>}
            </li>
          ))}
        </ul>
      </div>
      <div>
        <H>Certifications</H>
        <ul className="space-y-1">{certifications.map((c) => <li key={c.id} className="text-sm text-fg-muted">• {c.name} — {c.issuer}</li>)}</ul>
      </div>
      <div>
        <H>Engineering journey</H>
        <ol className="relative space-y-3 border-l border-hair-strong pl-4">
          {timeline.map((t) => (
            <li key={t.title}>
              <span className="font-mono text-xs text-accent">{t.year}</span>
              <p className="text-sm text-fg">{t.title}</p>
              <p className="text-xs text-fg-dim">{t.detail}</p>
            </li>
          ))}
        </ol>
      </div>
    </>
  ),

  exhibition: ({ onCaseStudy }) => (
    <>
      <p className="text-sm text-fg-muted">Every project, best first. Each case study covers the problem, architecture, decisions, measured results and known limitations.</p>
      <ul className="grid gap-3 sm:grid-cols-2">
        {projects.map((p) => (
          <li key={p.id} className="flex flex-col overflow-hidden rounded-xl border border-hair bg-ink/40">
            {p.cover && <img src={p.cover.src} alt="" loading="lazy" className="aspect-[16/9] w-full object-cover object-top" />}
            <div className="flex flex-1 flex-col p-3">
              <p className="text-sm font-medium text-fg">{p.shortName}</p>
              <p className="mt-1 flex-1 text-xs leading-relaxed text-fg-muted">{p.description}</p>
              <button type="button" onClick={() => onCaseStudy(p.id)} className="mt-3 min-h-10 rounded-lg border border-hair-strong text-xs text-fg hover:border-accent/50">
                Open {p.shortName} case study
              </button>
            </div>
          </li>
        ))}
      </ul>
    </>
  ),
};
