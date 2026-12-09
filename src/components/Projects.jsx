import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { profile, projects } from '../data/content';
import Section, { SectionHeading } from './ui/Section';
import ProjectCard from './ProjectCard';

// The case study is only ever needed after a click, so it ships as its own
// chunk instead of weighing down the initial load.
const CaseStudyModal = lazy(() => import('./CaseStudyModal'));

/** `/projects/<id>` → id, if it names a real project. */
export function projectIdFromPath(pathname) {
  const match = /^\/projects\/([\w-]+)\/?$/.exec(pathname);
  return match && projects.some((p) => p.id === match[1]) ? match[1] : null;
}

const baseTitle = `${profile.name} | AI/ML Engineer & Software Developer`;

export default function Projects() {
  // A shared case-study URL opens straight into that project.
  const [openId, setOpenId] = useState(() => projectIdFromPath(window.location.pathname));
  const [everOpened, setEverOpened] = useState(openId !== null);

  const activeProject = projects.find((project) => project.id === openId) ?? null;

  useEffect(() => {
    document.title = activeProject ? `${activeProject.shortName} — case study | ${profile.name}` : baseTitle;
  }, [activeProject]);

  // Back/forward buttons move between the page and an open case study.
  useEffect(() => {
    const onPop = () => setOpenId(projectIdFromPath(window.location.pathname));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const openCaseStudy = useCallback((id) => {
    setEverOpened(true);
    setOpenId(id);
    window.history.pushState({ caseStudy: id }, '', `/projects/${id}`);
  }, []);

  const closeCaseStudy = useCallback(() => {
    setOpenId(null);
    // Opened from the page → go back; landed on the URL directly → swap it for the home URL.
    if (window.history.state?.caseStudy) window.history.back();
    else window.history.replaceState(null, '', '/portfolio#projects');
  }, []);

  return (
    <Section id="projects">
      <SectionHeading
        id="projects"
        eyebrow="Featured Projects"
        title="Things I've built end to end."
        description="Each case study covers the problem, architecture, decisions, measured results and known limitations — written so an interviewer can judge the engineering, not just the screenshots."
      />

      <div className="mt-14 space-y-8 lg:mt-16 lg:space-y-10">
        {projects.map((project, index) => (
          <ProjectCard key={project.id} project={project} index={index} onOpenCaseStudy={openCaseStudy} />
        ))}
      </div>

      {everOpened && (
        <Suspense fallback={null}>
          <CaseStudyModal project={activeProject} onClose={closeCaseStudy} />
        </Suspense>
      )}
    </Section>
  );
}
