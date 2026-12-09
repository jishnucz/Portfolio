import { useEffect, useState } from 'react';
import { profile } from '../data/content';
import Section, { SectionHeading } from './ui/Section';
import Reveal, { RevealGroup, RevealItem } from './ui/Reveal';
import Button from './ui/Button';
import Icon from './ui/Icon';

const channels = [
  {
    id: 'email',
    label: 'Email',
    value: profile.email,
    href: profile.emailHref,
    icon: 'Mail',
    copyable: true,
    external: true,
  },
  {
    id: 'phone',
    label: 'Phone',
    value: profile.phone,
    href: `tel:${profile.phoneHref}`,
    icon: 'Phone',
    copyable: true,
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    value: profile.linkedinHandle,
    href: profile.linkedin,
    icon: 'Linkedin',
    external: true,
  },
  {
    id: 'github',
    label: 'GitHub',
    value: profile.githubHandle,
    href: profile.github,
    icon: 'Github',
    external: true,
  },
];

export default function Contact() {
  return (
    <Section id="contact" className="overflow-hidden bg-ink-soft/40">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-hair-strong to-transparent"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-40 left-1/2 h-[30rem] w-[50rem] -translate-x-1/2 opacity-[0.13] blur-[110px]"
        style={{ background: 'radial-gradient(ellipse at center, var(--color-accent), transparent 65%)' }}
        aria-hidden="true"
      />

      <div className="relative">
        <SectionHeading
          id="contact"
          eyebrow="Contact"
          title="Let's Build Something Useful."
          description="I'm always interested in opportunities where software engineering, data, and AI can solve meaningful problems."
          align="center"
        />

        {/* Primary actions */}
        <Reveal
          delay={0.1}
          className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row sm:flex-wrap"
        >
          <Button as="a" href={profile.emailHref} target="_blank" rel="noreferrer noopener" size="lg" className="w-full sm:w-auto">
            <Icon name="Mail" className="h-4 w-4" />
            Email Me
          </Button>

          <Button
            as="a"
            href={profile.linkedin}
            target="_blank"
            rel="noreferrer noopener"
            variant="outline"
            size="lg"
            className="w-full sm:w-auto"
          >
            <Icon name="Linkedin" className="h-4 w-4" />
            LinkedIn
          </Button>

          <Button
            as="a"
            href={profile.github}
            target="_blank"
            rel="noreferrer noopener"
            variant="outline"
            size="lg"
            className="w-full sm:w-auto"
          >
            <Icon name="Github" className="h-4 w-4" />
            GitHub
          </Button>
        </Reveal>

        {/* Channels */}
        <RevealGroup className="mx-auto mt-12 grid max-w-3xl gap-3 sm:grid-cols-2" stagger={0.07}>
          {channels.map((channel) => (
            <RevealItem key={channel.id}>
              <ChannelCard channel={channel} />
            </RevealItem>
          ))}
        </RevealGroup>

        {/* Closing */}
        <Reveal delay={0.15} className="mx-auto mt-20 max-w-2xl text-center">
          <p className="text-2xl font-semibold tracking-tight text-fg sm:text-3xl">
            Have a problem worth solving?
          </p>
          <a
            href={profile.emailHref}
            target="_blank"
            rel="noreferrer noopener"
            className="group mt-3 inline-flex items-center gap-2 text-2xl font-semibold tracking-tight text-accent sm:text-3xl"
          >
            Let&apos;s talk.
            <Icon
              name="ArrowUpRight"
              className="h-6 w-6 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </a>
        </Reveal>
      </div>
    </Section>
  );
}

function ChannelCard({ channel }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(channel.value);
      setCopied(true);
    } catch {
      // Clipboard permission denied — the link itself still works.
    }
  };

  return (
    <div className="group flex items-center gap-4 rounded-xl border border-hair bg-panel/60 p-4 transition-colors duration-300 hover:border-accent/30">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-hair bg-ink-soft text-fg-muted transition-colors group-hover:text-accent">
        <Icon name={channel.icon} className="h-[1.05rem] w-[1.05rem]" />
      </span>

      <a
        href={channel.href}
        {...(channel.external ? { target: '_blank', rel: 'noreferrer noopener' } : {})}
        className="min-w-0 flex-1"
      >
        <span className="mono-label block">{channel.label}</span>
        <span className="mt-0.5 block truncate text-sm text-fg transition-colors group-hover:text-accent-soft">
          {channel.value}
        </span>
      </a>

      {channel.copyable && (
        <button
          type="button"
          onClick={copy}
          aria-label={`Copy ${channel.label.toLowerCase()}`}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-transparent text-fg-dim transition-colors hover:border-hair-strong hover:text-fg"
        >
          <Icon name={copied ? 'Check' : 'Copy'} className={`h-4 w-4 ${copied ? 'text-accent' : ''}`} />
          <span className="sr-only" role="status" aria-live="polite">
            {copied ? `${channel.label} copied` : ''}
          </span>
        </button>
      )}
    </div>
  );
}
