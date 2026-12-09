import { describe, expect, it } from 'vitest';
import { ask, sanitize, search } from '../../src/assistant/engine.js';

const top = (q) => ask(q);

describe('Yuri retrieval', () => {
  it.each([
    ['What did Jishnu do at GE Aerospace?', 'ge-aerospace'],
    ['What are his strongest technical skills?', 'strongest-skills'],
    ['Show his best AI projects.', 'ai-projects'],
    ['Explain TrueGlyph.', 'project-trueglyph'],
    ['Tell me about CropCast.', 'project-cropcast'],
    ['Which projects demonstrate full-stack development?', 'fullstack-projects'],
    ['Where can I download his résumé?', 'resume'],
    ['Where can I download his CV', 'resume'],
    ['What research has he published?', 'research'],
    ['How do I contact him?', 'contact'],
    ['Tell me about Comet Code', 'venture'],
    ['What is PlanCo?', 'project-planco'],
    ['What is his CGPA?', 'education'],
  ])('%s → %s', (q, id) => {
    const r = top(q);
    expect(r.kind).toBe('answer');
    expect(r.matches[0].doc.id).toBe(id);
  });

  it.each(['What is the capital of France?', 'Does he have a PhD from MIT?', 'asdkjh qwe', 'What is his salary expectation?'])(
    'refuses to guess: %s',
    (q) => expect(top(q).kind).toBe('unknown')
  );

  it('answers come verbatim from the knowledge base', () => {
    const r = top('Explain TrueGlyph');
    expect(r.text).toContain('TrueGlyph');
    expect(r.actions.some((a) => a.href === '/projects/trueglyph')).toBe(true);
  });

  it('sanitises untrusted input', () => {
    expect(sanitize('a\u0000b\u001fc')).toBe('a b c');
    expect(sanitize('x'.repeat(1000))).toHaveLength(300);
    expect(ask('').kind).toBe('empty');
    expect(() => search('<script>alert(1)</script>')).not.toThrow();
  });
});
