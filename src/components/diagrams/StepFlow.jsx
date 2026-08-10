import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import Icon from '../ui/Icon';

/**
 * Vertical stepped flow used by both the crop-stress ML pipeline and the
 * VitaGuide questionnaire walkthrough.
 *
 * A "signal" advances down the chain on a timer so the diagram reads as a
 * moving system; hovering, focusing or clicking hands control back to the
 * visitor, and reduced-motion pins it open with every step lit.
 */
export default function StepFlow({
  steps,
  label,
  autoAdvance = true,
  interval = 2100,
  className = '',
}) {
  const prefersReduced = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!autoAdvance || paused || prefersReduced) return;

    const timer = setInterval(() => {
      setActiveIndex((current) => (current + 1) % steps.length);
    }, interval);

    return () => clearInterval(timer);
  }, [autoAdvance, paused, prefersReduced, steps.length, interval]);

  return (
    <div
      className={className}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {label && (
        <div className="mb-4 flex items-center justify-between gap-3">
          <span className="mono-label">{label}</span>
          {!prefersReduced && autoAdvance && (
            <span className="font-mono text-[0.625rem] text-fg-dim">
              {String(activeIndex + 1).padStart(2, '0')} / {String(steps.length).padStart(2, '0')}
            </span>
          )}
        </div>
      )}

      <ol className="relative">
        {steps.map((step, index) => {
          const isActive = prefersReduced || index === activeIndex;
          const isPast = !prefersReduced && index < activeIndex;
          const isLast = index === steps.length - 1;

          return (
            <li key={step.step} className="relative">
              <button
                type="button"
                onClick={() => setActiveIndex(index)}
                onFocus={() => {
                  setPaused(true);
                  setActiveIndex(index);
                }}
                onBlur={() => setPaused(false)}
                aria-current={isActive ? 'step' : undefined}
                className={`relative flex w-full items-start gap-3.5 rounded-xl border p-3 text-left transition-all duration-300 sm:gap-4 sm:p-3.5 ${
                  isActive
                    ? 'border-accent/35 bg-accent/[0.07]'
                    : 'border-transparent bg-transparent hover:border-hair hover:bg-panel/60'
                }`}
              >
                <span
                  className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-all duration-300 ${
                    isActive
                      ? 'border-accent/50 bg-accent/15 text-accent'
                      : isPast
                        ? 'border-hair-strong bg-panel text-fg-muted'
                        : 'border-hair bg-panel/80 text-fg-dim'
                  }`}
                >
                  <Icon name={step.icon} className="h-[1.05rem] w-[1.05rem]" />
                </span>

                <span className="min-w-0 flex-1 pt-0.5">
                  <span
                    className={`block text-sm font-medium transition-colors duration-300 ${
                      isActive ? 'text-fg' : 'text-fg-muted'
                    }`}
                  >
                    {step.step}
                  </span>
                  <span
                    className={`mt-0.5 block text-xs leading-relaxed transition-colors duration-300 ${
                      isActive ? 'text-fg-muted' : 'text-fg-dim'
                    }`}
                  >
                    {step.detail}
                  </span>
                </span>

                <span
                  className={`mt-1 font-mono text-[0.625rem] transition-colors duration-300 ${
                    isActive ? 'text-accent' : 'text-fg-dim/70'
                  }`}
                  aria-hidden="true"
                >
                  {String(index + 1).padStart(2, '0')}
                </span>
              </button>

              {/* Connector */}
              {!isLast && (
                <span
                  className="relative ml-[1.8rem] flex h-5 w-px sm:ml-[1.85rem]"
                  aria-hidden="true"
                >
                  <span className="absolute inset-0 bg-hair-strong" />
                  <motion.span
                    className="absolute inset-x-0 top-0 origin-top bg-accent"
                    initial={false}
                    animate={{ scaleY: prefersReduced || index < activeIndex ? 1 : 0 }}
                    transition={{ duration: 0.4, ease: 'easeOut' }}
                    style={{ height: '100%' }}
                  />
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
