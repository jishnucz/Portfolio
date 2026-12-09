import { useEffect, useRef, useState } from 'react';
import { ask, suggestions, MIN_SCORE } from './engine.js';
import { useEscapeKey } from '../hooks';
import Icon from '../components/ui/Icon';

/**
 * Floating "Ask Yuri" assistant. Answers come only from the portfolio's own
 * content (see engine.js) — no network calls, so no keys to leak and nothing
 * a visitor types ever leaves the browser.
 */
export default function YuriChat({ className = '' }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const toggleRef = useRef(null);

  useEscapeKey(open, () => {
    setOpen(false);
    toggleRef.current?.focus();
  });

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages]);

  // Other parts of the site (the 3D AI lab) can open Yuri with a question.
  useEffect(() => {
    const onAsk = (e) => {
      setOpen(true);
      if (e.detail) submit(e.detail);
    };
    window.addEventListener('yuri:ask', onAsk);
    return () => window.removeEventListener('yuri:ask', onAsk);
  }, []);

  function submit(text) {
    const q = text.trim();
    if (!q) return;
    setMessages((m) => [...m, { from: 'user', text: q }, { from: 'yuri', ...ask(q) }]);
    setDraft('');
  }

  return (
    <div className={`fixed right-4 bottom-4 z-[70] flex flex-col items-end gap-3 sm:right-6 sm:bottom-6 ${className}`}>
      {open && (
        <section
          id="yuri-panel"
          role="dialog"
          aria-label="Ask Yuri, the portfolio assistant"
          className="flex h-[min(34rem,calc(100svh-7rem))] w-[min(24rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-hair-strong bg-panel shadow-2xl"
        >
          <header className="flex items-start justify-between gap-3 border-b border-hair p-4">
            <div>
              <h2 className="text-sm font-semibold text-fg">Yuri</h2>
              <p className="mt-0.5 text-[0.6875rem] leading-snug text-fg-dim">
                Answers only from this portfolio. Runs in your browser — nothing you type is sent anywhere.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close Yuri"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-fg-muted hover:bg-white/5 hover:text-fg"
            >
              <Icon name="X" className="h-4 w-4" />
            </button>
          </header>

          <div ref={listRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
            {messages.length === 0 && (
              <div>
                <p className="text-sm text-fg-muted">Hi — I can tell you about Jishnu’s experience, projects, skills and research. Try:</p>
                <Chips items={suggestions} onPick={submit} />
              </div>
            )}
            {messages.map((m, i) => (m.from === 'user' ? <UserBubble key={i} text={m.text} /> : <Answer key={i} reply={m} onPick={submit} />))}
          </div>

          <form
            className="flex gap-2 border-t border-hair p-3"
            onSubmit={(e) => {
              e.preventDefault();
              submit(draft);
            }}
          >
            <label htmlFor="yuri-input" className="sr-only">Your question</label>
            <input
              id="yuri-input"
              ref={inputRef}
              value={draft}
              maxLength={300}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Ask about projects, skills, GE…"
              autoComplete="off"
              className="min-h-11 min-w-0 flex-1 rounded-lg border border-hair-strong bg-ink/60 px-3 text-sm text-fg placeholder:text-fg-dim focus:border-accent/60 focus:outline-none"
            />
            <button type="submit" aria-label="Send question" className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-accent text-ink hover:bg-accent-soft">
              <Icon name="Send" className="h-4 w-4" />
            </button>
          </form>
        </section>
      )}

      <button
        ref={toggleRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="yuri-panel"
        className="inline-flex min-h-12 items-center gap-2 rounded-full border border-accent/40 bg-panel/95 px-4 text-sm font-medium text-fg shadow-xl backdrop-blur hover:border-accent"
      >
        <Icon name="Bot" className="h-4.5 w-4.5 text-accent" />
        {open ? 'Close Yuri' : 'Ask Yuri'}
      </button>
    </div>
  );
}

function Chips({ items, onPick }) {
  return (
    <div className="mt-3 flex flex-wrap gap-1.5">
      {items.map((s) => (
        <button key={s} type="button" onClick={() => onPick(s)} className="min-h-9 rounded-full border border-hair-strong px-3 text-left text-xs text-fg-muted hover:border-accent/50 hover:text-fg">
          {s}
        </button>
      ))}
    </div>
  );
}

function UserBubble({ text }) {
  return (
    <p className="ml-8 rounded-xl rounded-br-sm bg-accent/15 px-3 py-2 text-sm text-fg">
      <span className="sr-only">You asked: </span>
      {text}
    </p>
  );
}

function Answer({ reply, onPick }) {
  return (
    <div className="mr-4 rounded-xl rounded-bl-sm border border-hair bg-ink/50 px-3 py-2.5">
      <span className="sr-only">Yuri answered: </span>
      {reply.title && <p className="mb-1.5 font-mono text-[0.625rem] tracking-[0.12em] text-accent uppercase">{reply.title}</p>}
      <p className="text-sm leading-relaxed whitespace-pre-line text-fg-muted">{reply.text}</p>
      {reply.actions?.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {reply.actions.map((a) => {
            const external = /^https?:/.test(a.href);
            return (
              <a
                key={a.href + a.label}
                href={a.href}
                {...(a.download ? { download: '' } : {})}
                {...(external ? { target: '_blank', rel: 'noreferrer noopener' } : {})}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-hair-strong px-3 text-xs text-fg hover:border-accent/50"
              >
                {a.label}
                {external && <Icon name="ArrowUpRight" className="h-3 w-3" />}
              </a>
            );
          })}
        </div>
      )}
      {reply.suggestions && <Chips items={reply.suggestions} onPick={onPick} />}
      {reply.matches?.length > 0 && (
        <details className="mt-2.5 text-[0.6875rem] text-fg-dim">
          <summary className="cursor-pointer select-none">How Yuri found this</summary>
          <ol className="mt-1.5 space-y-0.5 font-mono">
            {reply.matches.map((m) => (
              <li key={m.doc.id}>
                {m.score.toFixed(2)} · {m.doc.title}
              </li>
            ))}
          </ol>
          <p className="mt-1">BM25 keyword ranking over the portfolio; answers scoring below {MIN_SCORE} are refused.</p>
        </details>
      )}
    </div>
  );
}
