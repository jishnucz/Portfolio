import { profile } from '../data/content';
import Reveal from './ui/Reveal';
import Button from './ui/Button';
import Icon from './ui/Icon';

const contents = [
  { label: 'Experience', value: '2 internships' },
  { label: 'Projects', value: '3 systems' },
  { label: 'Education', value: 'M.Tech · B.Tech' },
  { label: 'Publications', value: '2 conferences' },
];

export default function ResumeCTA() {
  return (
    <section aria-labelledby="resume-heading" className="relative py-8 sm:py-12">
      <div className="container-page">
        <Reveal className="relative overflow-hidden rounded-2xl border border-hair bg-gradient-to-br from-panel-2 via-panel to-panel">
          <div className="grid-backdrop pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
          <div
            className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full opacity-[0.12] blur-3xl"
            style={{ background: 'radial-gradient(circle, var(--color-accent), transparent 70%)' }}
            aria-hidden="true"
          />

          <div className="relative grid gap-8 p-7 sm:p-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-12">
            <div className="max-w-xl">
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-accent/60" aria-hidden="true" />
                <span className="mono-label text-accent">Resume</span>
              </div>

              <h2
                id="resume-heading"
                className="mt-4 text-2xl font-semibold tracking-tight text-fg sm:text-3xl"
              >
                Want the complete picture?
              </h2>

              <p className="mt-3 text-[0.9375rem] leading-relaxed text-fg-muted">
                Explore my experience, projects, technical skills, and academic background in my
                resume.
              </p>

              <dl className="mt-7 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
                {contents.map((item) => (
                  <div key={item.label}>
                    <dt className="mono-label">{item.label}</dt>
                    <dd className="mt-1 text-sm font-medium text-fg">{item.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="flex flex-col gap-3 lg:w-56">
              <Button
                as="a"
                href={profile.resumePath}
                download={profile.resumeFileName}
                size="lg"
                className="w-full"
              >
                <Icon name="Download" className="h-4 w-4" />
                Download Resume
              </Button>

              <Button
                as="a"
                href={profile.resumePath}
                target="_blank"
                rel="noreferrer noopener"
                variant="outline"
                size="lg"
                className="w-full"
              >
                <Icon name="FileText" className="h-4 w-4" />
                View in browser
              </Button>

              <p className="text-center font-mono text-[0.625rem] text-fg-dim">PDF · 1 page</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
