import { navLinks, profile } from '../data/content';
import { useScrollToSection } from '../hooks';
import Icon from './ui/Icon';

export default function Footer() {
  const scrollToSection = useScrollToSection();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-hair bg-ink">
      <div className="container-page py-12">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-sm">
            <a
              href="#home"
              onClick={(event) => {
                event.preventDefault();
                scrollToSection('home');
              }}
              className="inline-flex items-center gap-2.5"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-hair-strong bg-panel font-mono text-sm font-semibold text-accent">
                JM
              </span>
              <span className="text-sm font-semibold tracking-tight text-fg">Jishnu M</span>
            </a>

            <p className="mt-4 text-sm leading-relaxed text-fg-dim">
              Software Engineer working across AI/ML, data, and full-stack systems.
            </p>

            <div className="mt-5 flex items-center gap-2">
              <FooterIconLink href={profile.emailHref} icon="Mail" label="Email Jishnu M" external />
              <FooterIconLink href={profile.linkedin} icon="Linkedin" label="LinkedIn profile" external />
              <FooterIconLink href={profile.github} icon="Github" label="GitHub profile" external />
            </div>
          </div>

          <nav aria-label="Footer" className="lg:pt-1">
            <ul className="grid grid-cols-2 gap-x-10 gap-y-2.5 sm:grid-cols-4 lg:grid-cols-2">
              {navLinks.map((link) => (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    onClick={(event) => {
                      event.preventDefault();
                      scrollToSection(link.id);
                    }}
                    className="inline-block py-1.5 text-sm text-fg-muted transition-colors hover:text-accent"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-hair pt-6 sm:flex-row sm:items-center">
          <p className="font-mono text-[0.6875rem] text-fg-dim">
            © {year} Jishnu M. Built with React, Tailwind CSS &amp; Framer Motion.
          </p>

          <button
            type="button"
            onClick={() => scrollToSection('home')}
            className="group inline-flex items-center gap-2 py-1.5 text-xs text-fg-dim transition-colors hover:text-fg"
          >
            Back to top
            <Icon
              name="ArrowUpRight"
              className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5"
            />
          </button>
        </div>
      </div>
    </footer>
  );
}

function FooterIconLink({ href, icon, label, external }) {
  return (
    <a
      href={href}
      aria-label={label}
      {...(external ? { target: '_blank', rel: 'noreferrer noopener' } : {})}
      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-hair bg-panel/60 text-fg-dim transition-colors hover:border-accent/40 hover:text-accent"
    >
      <Icon name={icon} className="h-4 w-4" />
    </a>
  );
}
