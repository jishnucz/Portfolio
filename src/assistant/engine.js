/**
 * Yuri's retrieval engine: BM25 over the portfolio knowledge base, with a small
 * synonym table so "cv" finds the résumé and "GE" finds GE Aerospace. Answers
 * are the matched document's own text — nothing is generated, so nothing can
 * be invented. Runs entirely in the browser: no API key, no server, no cost.
 */
import { documents, suggestions } from './knowledge.js';

const STOP = new Set('a an and are about any as at be by can could did do does for from has have he his how i in is it its me of on or show tell than that the their them this to was what where which who why will with you your give list explain describe please jishnu jishnus him m know doe'.split(' '));

// Query-side expansion: each term also searches for its synonyms.
const SYNONYMS = {
  ge: ['aerospace', 'det'], cv: ['resume'], résumé: ['resume'], paper: ['publication', 'research'],
  papers: ['publication', 'research'], publish: ['publication', 'research'], published: ['publication', 'research'],
  ml: ['machine', 'learning', 'ai'], ai: ['ml', 'artificial'], llm: ['ai', 'rag'], agent: ['mcp', 'llm'], agents: ['mcp', 'llm'],
  fullstack: ['full', 'stack'], mern: ['full', 'stack', 'react', 'node'], weather: ['cropcast', 'forecast'],
  farmer: ['cropcast'], farming: ['cropcast'], agriculture: ['cropcast'], crop: ['cropcast'], pdf: ['trueglyph'],
  ocr: ['trueglyph'], house: ['planco'], plan: ['planco'], architecture: ['planco'], erp: ['college', 'comet'],
  company: ['comet', 'venture'], startup: ['comet', 'venture'], hire: ['contact'], email: ['contact'],
  degree: ['education'], college: ['education'], university: ['education'], skill: ['skills'], strength: ['strongest', 'skills'],
  assistant: ['yuri'], voice: ['yuri'], vitamin: ['vitaguide'], health: ['vitaguide'], classroom: ['learnarena'],
};

export function tokenize(text) {
  return String(text)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .split(/[^a-z0-9.]+/)
    .map((t) => t.replace(/^\.+|\.+$/g, '').replace(/(?<=..)(ies)$/, 'y').replace(/(?<=...)(s)$/, ''))
    .filter((t) => t && !STOP.has(t));
}

// Index once at module load. Keywords count three times: they are curated.
const K1 = 1.4;
const B = 0.7;
const index = documents.map((doc) => {
  const terms = [...tokenize(doc.text), ...Array(3).fill(tokenize(`${doc.title} ${doc.keywords}`)).flat()];
  const tf = new Map();
  for (const t of terms) tf.set(t, (tf.get(t) ?? 0) + 1);
  return { doc, tf, len: terms.length, titleTerms: new Set(tokenize(doc.title)) };
});
const avgLen = index.reduce((s, d) => s + d.len, 0) / index.length;
const df = new Map();
for (const { tf } of index) for (const t of tf.keys()) df.set(t, (df.get(t) ?? 0) + 1);
const idf = (t) => Math.log(1 + (index.length - (df.get(t) ?? 0) + 0.5) / ((df.get(t) ?? 0) + 0.5));

/** Untrusted input → bounded, printable text. */
export function sanitize(input) {
  return String(input ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, 300);
}

/** Ranked matches with scores, for the "how Yuri found this" view. */
export function search(query, limit = 3) {
  const base = tokenize(sanitize(query));
  const terms = [...new Set([...base, ...base.flatMap((t) => SYNONYMS[t] ?? [])])];
  return index
    .map(({ doc, tf, len, titleTerms }) => {
      // Naming a project/topic outright should win even for long case studies.
      let score = base.some((t) => titleTerms.has(t)) ? 2 : 0;
      for (const t of terms) {
        const f = tf.get(t);
        if (f) score += idf(t) * ((f * (K1 + 1)) / (f + K1 * (1 - B + (B * len) / avgLen)));
      }
      return { doc, score };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export const MIN_SCORE = 2.2;

/** The single entry point the UI calls. */
export function ask(query) {
  const q = sanitize(query);
  if (!q) return { kind: 'empty', text: 'Ask me about Jishnu’s work, skills, education or how to reach him.', actions: [], matches: [] };
  const matches = search(q);
  if (!matches.length || matches[0].score < MIN_SCORE) {
    return {
      kind: 'unknown',
      text: 'I only know what is published in this portfolio, and I could not find that here — so I won’t guess. Try one of these, or email Jishnu directly.',
      actions: [],
      suggestions,
      matches,
    };
  }
  const { doc } = matches[0];
  return { kind: 'answer', title: doc.title, text: doc.answer, actions: doc.actions, matches };
}

export { suggestions };
