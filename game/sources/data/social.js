// Portfolio port: Jishnu's links, from src/data/content.js.
// Order = pedestal order in areas.glb (right to left): CV, IEEE, PyPI, mail, (empty), GitHub, LinkedIn, JM badges.
import { profile, projects, research } from './portfolio.js'

const paper = research.find((r) => r.id === 'iciiit-2026').link
const pypi = projects.find((p) => p.id === 'trueglyph').links.find((l) => l.href.includes('pypi.org')).href

export default [
    { name: 'Résumé', url: profile.resumePath, align: 'right' },
    { name: 'IEEE paper', url: paper, align: 'right' },
    { name: 'TrueGlyph on PyPI', url: pypi, align: 'right' },
    { name: 'Mail', url: profile.emailHref, align: 'right' },
    null, // empty pedestal: the Comet Code badge was removed, the slot keeps the others in place
    { name: 'GitHub', url: profile.github, align: 'right' },
    { name: 'LinkedIn', url: profile.linkedin, align: 'left' },
    { name: 'Portfolio', url: '/portfolio', align: 'left' },
]
