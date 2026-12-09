/**
 * Portfolio port: Jishnu's career timeline for the Career area.
 * Dates are the résumé's (public/Jishnu_M_Resume.pdf, also in src/data/content.js).
 * 1 world unit = 1 year along the track. Lanes: 0 education, 1 work, 2 research.
 * Papers have only a year, so they span that year ("during 2023").
 * Comet Code is not on the timeline: no verified start date exists.
 */
const from = (year, month) => year + (month - 1) / 12 // start of that month
const to = (year, month) => year + month / 12 // end of that month

export const careerStart = 2019
export const careerEnd = 2026

const line = (texture, title, subtitle, start, end, color, lane) =>
    ({ texture, title, subtitle, start, size: end - start, hasEnd: true, color, lane })

export const careerLines = [
    line('careerBtech', 'B.Tech CSE', 'JCET Palakkad · 2019–2023', from(2019, 7), to(2023, 5), 'blue', 0),
    line('careerSynnefo', 'Full stack intern', 'Synnefo · Aug 2023–Feb 2024', from(2023, 8), to(2024, 2), 'orange', 1),
    line('careerPaper2023', 'Conference paper', 'ICICAEPHAM · 2023', from(2023, 1), to(2023, 12), 'purple', 2),
    line('careerMtech', 'M.Tech CSE', 'Amrita · 2024–2026', from(2024, 7), to(2026, 5), 'blue', 0),
    line('careerGe', 'Data science intern', 'GE Aerospace · Jan–Jul 2026', from(2026, 1), to(2026, 7), 'orange', 1),
    line('careerPaper2026', 'IEEE paper', 'ICIIIT · IIIT Kottayam 2026', from(2026, 1), to(2026, 12), 'purple', 2),
]
