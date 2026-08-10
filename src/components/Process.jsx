import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { process } from '../data/content';
import Section, { SectionHeading } from './ui/Section';
import Icon from './ui/Icon';

/**
 * "How I Build" — a five-step workflow whose connecting line draws itself as
 * the section scrolls through the viewport.
 */
export default function Process() {
  const prefersReduced = useReducedMotion();
  const trackRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start 0.85', 'end 0.45'],
  });
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 90, damping: 26, mass: 0.4 });
  const lineScale = useTransform(smoothProgress, [0, 1], [0, 1]);

  return (
    <Section id="process">
      <SectionHeading
        id="process"
        eyebrow="Engineering Approach"
        title="How I Build"
        description="The same five steps whether it's a forecasting model, a REST API, or a desktop tool replacing a spreadsheet."
        align="center"
      />

      <div ref={trackRef} className="relative mt-14 lg:mt-20">
        {/*
          Desktop connector. It runs from the centre of the first marker to the
          centre of the last: with a 5-column grid and a 1.5rem gap, the final
          marker's centre sits at 20% - 2.7rem from the right edge.
        */}
        <div
          className="pointer-events-none absolute left-6 right-[calc(20%-2.7rem)] top-6 hidden lg:block"
          aria-hidden="true"
        >
          <div className="relative h-px w-full bg-hair">
            <motion.div
              className="absolute inset-y-0 left-0 w-full origin-left bg-gradient-to-r from-accent via-accent to-accent/40"
              style={{ scaleX: prefersReduced ? 1 : lineScale }}
            />
          </div>
        </div>

        {/* Mobile connector */}
        <div className="pointer-events-none absolute bottom-6 left-6 top-6 w-px lg:hidden" aria-hidden="true">
          <div className="relative h-full w-px bg-hair">
            <motion.div
              className="absolute inset-x-0 top-0 h-full origin-top bg-gradient-to-b from-accent via-accent to-accent/40"
              style={{ scaleY: prefersReduced ? 1 : lineScale }}
            />
          </div>
        </div>

        <ol className="relative grid gap-8 lg:grid-cols-5 lg:gap-6">
          {process.map((step, index) => (
            <motion.li
              key={step.number}
              initial={prefersReduced ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 0.5, delay: index * 0.09, ease: [0.22, 1, 0.36, 1] }}
              className="group relative flex gap-5 pl-0 lg:flex-col lg:gap-0 lg:pl-0"
            >
              {/* Marker */}
              <div className="relative z-10 shrink-0">
                <span className="flex h-12 w-12 items-center justify-center rounded-full border border-hair-strong bg-panel text-fg-muted transition-all duration-300 group-hover:border-accent/50 group-hover:bg-accent/10 group-hover:text-accent">
                  <Icon name={step.icon} className="h-5 w-5" />
                </span>
              </div>

              <div className="min-w-0 pb-2 lg:pt-6">
                <div className="flex items-baseline gap-2.5">
                  <span className="font-mono text-xs text-accent">{step.number}</span>
                  <h3 className="text-base font-semibold tracking-tight text-fg">{step.title}</h3>
                </div>

                <p className="mt-2 text-sm leading-relaxed text-fg-muted">{step.description}</p>
                <p className="mt-2.5 text-xs leading-relaxed text-fg-dim">{step.detail}</p>
              </div>
            </motion.li>
          ))}
        </ol>
      </div>
    </Section>
  );
}
