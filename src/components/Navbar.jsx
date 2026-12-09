import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import { navLinks, profile } from '../data/content';
import { useEscapeKey, useLockBodyScroll, useScrolled, useScrollSpy, useScrollToSection } from '../hooks';
import Icon from './ui/Icon';
import Button from './ui/Button';

const sectionIds = navLinks.map((link) => link.id);

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const scrolled = useScrolled(16);
  const activeId = useScrollSpy(sectionIds);
  const scrollToSection = useScrollToSection();
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll();
  const readingProgress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 });

  useLockBodyScroll(menuOpen);
  useEscapeKey(menuOpen, () => setMenuOpen(false));

  const handleNavigate = (event, id) => {
    event.preventDefault();
    setMenuOpen(false);
    // Let the menu close before scrolling so the sheet doesn't animate mid-scroll.
    requestAnimationFrame(() => scrollToSection(id));
  };

  return (
    <>
      <a
        href="#about"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-accent focus:px-5 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-ink-soft"
      >
        Skip to content
      </a>

      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'border-b border-hair bg-ink/80 backdrop-blur-xl supports-[backdrop-filter]:bg-ink/65'
            : 'border-b border-transparent bg-transparent'
        }`}
      >
        <nav
          aria-label="Primary"
          className={`container-page flex items-center justify-between transition-all duration-300 ${
            scrolled ? 'h-16' : 'h-20'
          }`}
        >
          {/* Wordmark */}
          <a
            href="#home"
            onClick={(event) => handleNavigate(event, 'home')}
            className="group flex items-center gap-2.5"
          >
            <span aria-hidden="true" className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-hair-strong bg-panel font-mono text-sm font-semibold text-accent transition-colors duration-200 group-hover:border-accent/50">
              JM
              <span className="absolute -bottom-px left-1/2 h-px w-4 -translate-x-1/2 bg-accent/70" aria-hidden="true" />
            </span>
            <span className="text-sm font-semibold tracking-tight text-fg">{profile.name}<span className="sr-only"> — back to top</span></span>
          </a>

          {/* Desktop links */}
          <ul className="hidden items-center gap-1 xl:flex">
            {navLinks.map((link) => {
              const isActive = activeId === link.id;
              return (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    onClick={(event) => handleNavigate(event, link.id)}
                    aria-current={isActive ? 'true' : undefined}
                    className={`relative rounded-full px-3.5 py-2 text-[0.8125rem] font-medium transition-colors duration-200 ${
                      isActive ? 'text-fg' : 'text-fg-muted hover:text-fg'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-pill"
                        className="absolute inset-0 rounded-full bg-white/[0.06] ring-1 ring-inset ring-white/[0.07]"
                        transition={
                          prefersReduced
                            ? { duration: 0 }
                            : { type: 'spring', stiffness: 380, damping: 32 }
                        }
                      />
                    )}
                    <span className="relative">{link.label}</span>
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-2">
            <a
              href="/world/"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 text-[0.8125rem] font-medium text-fg-muted transition-colors hover:text-accent"
            >
              <Icon name="Map" className="h-4 w-4" />
              <span className="hidden sm:inline">3D World</span>
              <span className="sr-only sm:hidden">Explore the 3D world</span>
            </a>
            {/* Wrapped rather than given `hidden` directly: the Button's own
                `inline-flex` would otherwise win the display-utility conflict. */}
            <span className="hidden sm:block">
              <Button
                as="a"
                href={profile.resumePath}
                download={profile.resumeFileName}
                variant="outline"
                size="sm"
              >
                <Icon name="Download" className="h-4 w-4" />
                Resume
              </Button>
            </span>

            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-hair-strong bg-panel/70 text-fg transition-colors hover:border-accent/40 xl:hidden"
            >
              <Icon name={menuOpen ? 'X' : 'Menu'} className="h-5 w-5" />
            </button>
          </div>
        </nav>

        {/* Reading progress */}
        <motion.div
          className="absolute inset-x-0 bottom-0 h-px origin-left bg-gradient-to-r from-accent to-accent/30"
          style={{ scaleX: readingProgress, opacity: scrolled ? 1 : 0 }}
          aria-hidden="true"
        />
      </header>

      {/* Mobile sheet */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            className="fixed inset-0 z-40 xl:hidden"
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div
              className="absolute inset-0 bg-ink/90 backdrop-blur-xl"
              onClick={() => setMenuOpen(false)}
              aria-hidden="true"
            />

            <motion.nav
              aria-label="Mobile"
              className="relative flex h-full flex-col justify-center px-8 pb-16 pt-24"
              initial={prefersReduced ? false : { y: -12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={prefersReduced ? undefined : { y: -12, opacity: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              <ul className="space-y-1">
                {navLinks.map((link, index) => (
                  <motion.li
                    key={link.id}
                    initial={prefersReduced ? false : { opacity: 0, x: -14 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: prefersReduced ? 0 : 0.05 + index * 0.04, duration: 0.3 }}
                  >
                    <a
                      href={`#${link.id}`}
                      onClick={(event) => handleNavigate(event, link.id)}
                      className={`flex items-baseline gap-4 rounded-xl px-2 py-3 text-2xl font-semibold tracking-tight transition-colors ${
                        activeId === link.id ? 'text-accent' : 'text-fg hover:text-accent-soft'
                      }`}
                    >
                      <span className="font-mono text-xs text-fg-dim">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      {link.label}
                    </a>
                  </motion.li>
                ))}
              </ul>

              <div className="mt-10 space-y-3 border-t border-hair pt-8">
                <Button as="a" href="/world/" variant="outline" size="md" className="w-full">
                  <Icon name="Map" className="h-4 w-4" />
                  Explore the 3D World
                </Button>
                <Button
                  as="a"
                  href={profile.resumePath}
                  download={profile.resumeFileName}
                  variant="primary"
                  size="md"
                  className="w-full"
                  onClick={() => setMenuOpen(false)}
                >
                  <Icon name="Download" className="h-4 w-4" />
                  Download Resume
                </Button>

                <div className="flex items-center gap-3">
                  <SocialLink href={profile.emailHref} icon="Mail" label="Email Jishnu M" external />
                  <SocialLink href={profile.linkedin} icon="Linkedin" label="LinkedIn profile" external />
                  <SocialLink href={profile.github} icon="Github" label="GitHub profile" external />
                </div>
              </div>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function SocialLink({ href, icon, label, external }) {
  return (
    <a
      href={href}
      aria-label={label}
      {...(external ? { target: '_blank', rel: 'noreferrer noopener' } : {})}
      className="inline-flex h-11 flex-1 items-center justify-center rounded-full border border-hair-strong bg-panel/60 text-fg-muted transition-colors hover:border-accent/40 hover:text-fg"
    >
      <Icon name={icon} className="h-[1.15rem] w-[1.15rem]" />
    </a>
  );
}
