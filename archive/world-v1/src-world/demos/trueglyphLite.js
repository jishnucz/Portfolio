/**
 * A browser re-implementation of a few of TrueGlyph's checks, for the demo
 * only. The real library (Python, PyPI: trueglyph) has ~20 detectors, word
 * lists, an extractor contest and OCR; this does what is possible with
 * Unicode alone and says so. Same rule as the library: never hide lost text.
 */
const LOST = /[\uFFFD\u0000\uE000-\uF8FF]|\(cid:\d+\)/gu;
const PRESENTATION = /[\uFB50-\uFDFF\uFE70-\uFEFF]/u; // Arabic presentation forms A/B
const CJK_LOOKALIKE = /[\u2E80-\u2FDF\uFE10-\uFE1F\uFE30-\uFE4F]/u; // radicals, vertical forms
const LIGATURE = /[\uFB00-\uFB06]/u;
const HIDDEN = /[\u00AD\u200B\u200C\u2060\uFEFF]/gu;
const CJK = '\u3000-\u303F\u3040-\u30FF\u3400-\u9FFF\uF900-\uFAFF〈〉';
const FRAGMENTED = new RegExp(`([${CJK}]) (?=[${CJK}])`, 'gu');

export const samples = [
  { id: 'urdu', label: 'Urdu (glyph codes)', text: 'ﺗﻣﮩﯾد ﭼوﻧﮑہ ﮨر اﻧﺳﺎن ﮐﯽ ذاﺗﯽ ﻋزت اور ﺣرﻣت' },
  { id: 'japanese', label: 'Japanese (vertical)', text: '︿ 前 ⽂ ﹀ ⼈ 類 社 会 の す べ て' },
  { id: 'hindi', label: 'Hindi (lost glyphs)', text: 'इसी घोषणा का सरकारी पाठ संयुक्त रा\uFFFD\uFFFDों की इन पांच भाषाओं म\uFFFD प्राप्य है' },
  { id: 'english', label: 'English (ligatures, spacing)', text: 'The ﬁnal ﬂow of the S U M M A R Y section was\u00AD clean.' },
];

export function check(input) {
  const text = String(input).slice(0, 4000);
  const issues = [];
  const repairs = {};
  let out = text;

  const lost = text.match(LOST)?.length ?? 0;
  if (lost) issues.push({ code: 'lost_glyphs', severity: 'severe', message: `${lost} character(s) were lost in extraction. Not repairable from the text — needs another extractor or OCR.` });

  if (PRESENTATION.test(out)) {
    const before = out;
    out = out.replace(/[\uFB50-\uFDFF\uFE70-\uFEFF]/gu, (c) => c.normalize('NFKC'));
    repairs.presentation_forms_to_letters = [...before].filter((c, i) => PRESENTATION.test(c)).length;
    issues.push({ code: 'presentation_forms', severity: 'moderate', message: 'Arabic glyph codes instead of letters (font mapping).' });
  }
  if (CJK_LOOKALIKE.test(out)) {
    const n = [...out].filter((c) => CJK_LOOKALIKE.test(c)).length;
    out = [...out].map((c) => (CJK_LOOKALIKE.test(c) ? c.normalize('NFKC') : c)).join('');
    repairs.cjk_lookalikes = n;
    issues.push({ code: 'cjk_lookalikes', severity: 'moderate', message: 'Kangxi radicals or vertical forms standing in for ordinary characters (⼈ is not 人).' });
  }
  const frag = out.match(FRAGMENTED)?.length ?? 0;
  if (frag >= 3) {
    out = out.replace(FRAGMENTED, '$1');
    repairs.cjk_fragments_joined = frag;
    issues.push({ code: 'cjk_fragmented', severity: 'moderate', message: 'CJK text broken into single characters.' });
  }
  if (LIGATURE.test(out)) {
    const n = [...out].filter((c) => LIGATURE.test(c)).length;
    out = out.replace(/[\uFB00-\uFB06]/gu, (c) => c.normalize('NFKC'));
    repairs.ligatures_expanded = n;
    issues.push({ code: 'ligatures', severity: 'minor', message: 'Typographic ligatures (ﬁ, ﬂ) instead of letters.' });
  }
  const hidden = out.match(HIDDEN)?.length ?? 0;
  if (hidden) {
    out = out.replace(HIDDEN, '');
    repairs.hidden_chars_removed = hidden;
    issues.push({ code: 'hidden_chars', severity: 'minor', message: 'Soft hyphens or zero-width characters inside words.' });
  }
  const spaced = out.match(/\b(?:[A-Z] ){3,}[A-Z]\b/g);
  if (spaced) {
    for (const s of spaced) out = out.replace(s, s.replace(/ /g, ''));
    repairs.letter_spacing_collapsed = spaced.length;
    issues.push({ code: 'letter_spaced', severity: 'minor', message: 'Letter-spaced heading (S U M M A R Y).' });
  }

  // Trust: lost text can never be "high"; the library reports the same way.
  const trust = lost ? 'low' : 'high';
  return { trust, issues, repairs, text: out };
}
