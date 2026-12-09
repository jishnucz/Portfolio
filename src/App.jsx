import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Experience from './components/Experience';
import Projects from './components/Projects';
import Skills from './components/Skills';
import Venture from './components/Venture';
import Process from './components/Process';
import Education from './components/Education';
import Research from './components/Research';
import ResumeCTA from './components/ResumeCTA';
import Contact from './components/Contact';
import Footer from './components/Footer';
import YuriChat from './assistant/YuriChat';

export default function App() {
  return (
    <>
      <Navbar />

      <main id="main">
        <Hero />
        <About />
        <Experience />
        <Projects />
        <Skills />
        <Venture />
        <Process />
        <Education />
        <Research />
        <ResumeCTA />
        <Contact />
      </main>

      <Footer />
      <YuriChat />
    </>
  );
}
