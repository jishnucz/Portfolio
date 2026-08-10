import { motion, useReducedMotion } from 'framer-motion';
import { profile } from '../data/content';
import { useScrollToSection } from '../hooks';
import Button from './ui/Button';
import Icon from './ui/Icon';
import HeroGraph from './HeroGraph';

const socials = [
  { id: 'github', href: profile.github, icon: 'Github', label: 'GitHub', handle: profile.githubHandle, external: true },
  { id: 'linkedin', href: profile.linkedin, icon: 'Linkedin', label: 'LinkedIn', handle: profile.linkedinHandle, external: true },
  { id: 'email', href: `mailto:${profile.email}`, icon: 'Mail', label: 'Email', handle: profile.email },
];

export default function Hero() {
  const scrollToSection = useScrollToSection();
  const prefersReduced = useReducedMotion();

  const rise = (delay) =>
    prefersReduced
      ? {}
      : {
          initial: { opacity: 0, y: 22 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] },
        };

  return (
    <section id="home" aria-labelledby="home-heading" className="relative overflow-hidden">
      {/* Backdrop: engineering grid + a single soft accent bloom */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="grid-backdrop absolute inset-0 [mask-image:radial-gradient(ellipse_75%_60%_at_50%_35%,black,transparent)]" />
        <div
          className="absolute -top-40 left-1/2 h-[38rem] w-[62rem] -translate-x-1/2 opacity-[0.16] blur-[110px]"
          style={{
            background:
              'radial-gradient(ellipse at center, var(--color-accent) 0%, transparent 65%)',
          }}
        />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-ink" />
      </div>

      <div className="container-page relative flex min-h-[100svh] flex-col justify-center pt-28 pb-16 sm:pt-32 lg:pt-24">
        <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-10">
          {/* Copy */}
          <div className="max-w-2xl">
            <motion.div
              {...rise(0.05)}
              className="inline-flex items-center gap-2.5 rounded-full border border-hair bg-panel/60 px-3.5 py-1.5 backdrop-blur-sm"
            >
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full rounded-full bg-accent animate-pulse-soft" />
              </span>
              <span className="font-mono text-[0.6875rem] tracking-[0.12em] text-fg-muted uppercase">
                M.Tech CSE · Open to opportunities
              </span>
            </motion.div>

            <motion.h1
              id="home-heading"
              {...rise(0.12)}
              className="mt-7 text-[2.5rem] leading-[1.06] font-semibold tracking-tight text-fg sm:text-6xl lg:text-[4.25rem]"
            >
              Hi, I&apos;m{' '}
              <span className="relative whitespace-nowrap">
                <span className="text-accent">Jishnu M.</span>
                <motion.span
                  aria-hidden="true"
                  className="absolute -bottom-1 left-0 h-px w-full origin-left bg-gradient-to-r from-accent via-accent/50 to-transparent"
                  initial={prefersReduced ? false : { scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.9, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
                />
              </span>
            </motion.h1>

            <motion.p
              {...rise(0.2)}
              className="mt-5 font-mono text-sm tracking-tight text-fg-muted sm:text-base"
            >
              Software Engineer <span className="text-accent/70">|</span> AI &amp; Data Science Enthusiast
            </motion.p>

            <motion.p
              {...rise(0.27)}
              className="mt-6 max-w-xl text-base leading-relaxed text-fg-muted sm:text-lg"
            >
              {profile.tagline}
            </motion.p>

            {/* Primary CTAs */}
            <motion.div {...rise(0.34)} className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <Button
                size="lg"
                onClick={() => scrollToSection('projects')}
                className="w-full sm:w-auto"
              >
                View My Work
                <Icon
                  name="ArrowRight"
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </Button>

              <Button
                as="a"
                href={profile.resumePath}
                download={profile.resumeFileName}
                variant="outline"
                size="lg"
                className="w-full sm:w-auto"
              >
                <Icon name="Download" className="h-4 w-4" />
                Download Resume
              </Button>

              <button
                type="button"
                onClick={() => scrollToSection('contact')}
                className="group inline-flex min-h-11 items-center justify-center gap-2 px-2 text-sm font-medium text-fg-muted transition-colors hover:text-accent sm:ml-1 sm:min-h-0"
              >
                Let&apos;s Connect
                <Icon
                  name="ArrowUpRight"
                  className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </button>
            </motion.div>

            {/* Social rail */}
            <motion.ul {...rise(0.42)} className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-1 sm:mt-10 sm:gap-x-5">
              {socials.map((social) => (
                <li key={social.id}>
                  <a
                    href={social.href}
                    {...(social.external ? { target: '_blank', rel: 'noreferrer noopener' } : {})}
                    className="group inline-flex min-h-11 items-center gap-2 px-1 text-sm text-fg-dim transition-colors hover:text-fg"
                  >
                    <Icon
                      name={social.icon}
                      className="h-[1.05rem] w-[1.05rem] transition-colors group-hover:text-accent"
                    />
                    <span className="border-b border-transparent pb-px transition-colors group-hover:border-hair-strong">
                      {social.label}
                    </span>
                  </a>
                </li>
              ))}
            </motion.ul>
          </div>

          {/* Visual */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="relative"
          >
            <HeroGraph />
          </motion.div>
        </div>

        {/* Scroll cue */}
        <motion.button
          type="button"
          onClick={() => scrollToSection('about')}
          {...rise(0.6)}
          className="group mx-auto mt-14 hidden items-center gap-2 text-xs text-fg-dim transition-colors hover:text-fg-muted lg:inline-flex"
          aria-label="Scroll to the About section"
        >
          <span className="mono-label">Scroll</span>
          <span className="flex h-8 w-5 items-start justify-center rounded-full border border-hair-strong p-1">
            <motion.span
              className="h-1.5 w-1 rounded-full bg-accent"
              animate={prefersReduced ? undefined : { y: [0, 8, 0], opacity: [1, 0.3, 1] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            />
          </span>
        </motion.button>
      </div>
    </section>
  );
}
