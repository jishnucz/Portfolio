import { Suspense, lazy, useCallback, useState } from 'react';
import { projects } from '../data/content';
import Section, { SectionHeading } from './ui/Section';
import ProjectCard from './ProjectCard';

// The case study is only ever needed after a click, so it ships as its own
// chunk instead of weighing down the initial load.
const CaseStudyModal = lazy(() => import('./CaseStudyModal'));

export default function Projects() {
  const [openId, setOpenId] = useState(null);
  // Once the chunk has loaded we keep the modal mounted (rendering nothing when
  // closed) so its exit animation can play.
  const [everOpened, setEverOpened] = useState(false);

  const activeProject = projects.find((project) => project.id === openId) ?? null;

  const openCaseStudy = useCallback((id) => {
    setEverOpened(true);
    setOpenId(id);
  }, []);
  const closeCaseStudy = useCallback(() => setOpenId(null), []);

  return (
    <Section id="projects">
      <SectionHeading
        id="projects"
        eyebrow="Featured Projects"
        title="Things I've built end to end."
        description="Three systems that each solve a real problem — an ML forecasting pipeline, a rule-based health decision-support tool, and a real-time classroom platform."
      />

      <div className="mt-14 space-y-8 lg:mt-16 lg:space-y-10">
        {projects.map((project, index) => (
          <ProjectCard
            key={project.id}
            project={project}
            index={index}
            onOpenCaseStudy={openCaseStudy}
          />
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
