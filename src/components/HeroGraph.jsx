import { useMemo, useRef, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import { heroGraph, heroGraphEdges } from '../data/content';

const nodeById = Object.fromEntries(heroGraph.map((node) => [node.id, node]));

/**
 * Abstract system graph: Python → AI → Data → Backend → Frontend → Applications.
 *
 * Lines are SVG (percentage coordinate space, non-scaling strokes) while the
 * nodes themselves are HTML chips — text stays crisp at every viewport, and
 * hovering a node dims everything it isn't connected to.
 */
export default function HeroGraph() {
  const prefersReduced = useReducedMotion();
  const [hovered, setHovered] = useState(null);
  const containerRef = useRef(null);

  // Gentle pointer parallax — desktop only, and never when reduced motion is on.
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const springX = useSpring(pointerX, { stiffness: 60, damping: 20, mass: 0.6 });
  const springY = useSpring(pointerY, { stiffness: 60, damping: 20, mass: 0.6 });
  const translateX = useTransform(springX, [-0.5, 0.5], [-10, 10]);
  const translateY = useTransform(springY, [-0.5, 0.5], [-8, 8]);

  const handlePointerMove = (event) => {
    if (prefersReduced || event.pointerType === 'touch' || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    pointerX.set((event.clientX - rect.left) / rect.width - 0.5);
    pointerY.set((event.clientY - rect.top) / rect.height - 0.5);
  };

  const resetPointer = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  const connected = useMemo(() => {
    if (!hovered) return null;
    const set = new Set([hovered]);
    heroGraphEdges.forEach(([from, to]) => {
      if (from === hovered) set.add(to);
      if (to === hovered) set.add(from);
    });
    return set;
  }, [hovered]);

  const isEdgeActive = (from, to) => !hovered || from === hovered || to === hovered;

  return (
    <motion.div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => {
        resetPointer();
        setHovered(null);
      }}
      style={prefersReduced ? undefined : { x: translateX, y: translateY }}
      className="relative mx-auto aspect-[5/4] w-full max-w-[34rem]"
      aria-hidden="true"
    >
      {/* Ambient glow behind the graph */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-[80%] w-[80%] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-[0.13] blur-3xl"
        style={{ background: 'radial-gradient(circle, var(--color-accent) 0%, transparent 68%)' }}
      />

      {/* Connective tissue */}
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        focusable="false"
      >
        <defs>
          <linearGradient id="edge-gradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--color-accent)" stopOpacity="0.55" />
            <stop offset="100%" stopColor="var(--color-accent)" stopOpacity="0.12" />
          </linearGradient>
        </defs>

        {heroGraphEdges.map(([fromId, toId]) => {
          const from = nodeById[fromId];
          const to = nodeById[toId];
          const active = isEdgeActive(fromId, toId);

          return (
            <g key={`${fromId}-${toId}`} className="transition-opacity duration-300" opacity={active ? 1 : 0.18}>
              {/* Static hairline */}
              <line
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                stroke="var(--color-hair-strong)"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />
              {/* Signal flowing along the wire */}
              <line
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                stroke="url(#edge-gradient)"
                strokeWidth="1.25"
                strokeDasharray="3 9"
                vectorEffect="non-scaling-stroke"
                className={prefersReduced ? undefined : 'animate-flow-dash'}
              />
            </g>
          );
        })}
      </svg>

      {/* Nodes */}
      {heroGraph.map((node, index) => {
        const dimmed = connected !== null && !connected.has(node.id);
        const isHovered = hovered === node.id;

        return (
          <motion.div
            key={node.id}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${node.x}%`, top: `${node.y}%` }}
            initial={prefersReduced ? false : { opacity: 0, scale: 0.85 }}
            animate={{ opacity: dimmed ? 0.35 : 1, scale: 1 }}
            transition={{
              delay: prefersReduced ? 0 : 0.35 + index * 0.09,
              duration: 0.5,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <span
              onPointerEnter={() => setHovered(node.id)}
              className={`pointer-events-auto flex items-center gap-2 rounded-full border px-2.5 py-1.5 backdrop-blur-md transition-colors duration-300 sm:px-3.5 sm:py-2 ${
                isHovered
                  ? 'border-accent/50 bg-accent/[0.12]'
                  : 'border-hair-strong bg-panel/80'
              }`}
            >
              <span className="relative flex h-1.5 w-1.5 shrink-0">
                <span
                  className={`absolute inline-flex h-full w-full rounded-full bg-accent ${
                    prefersReduced ? '' : 'animate-pulse-soft'
                  }`}
                  style={{ animationDelay: `${index * 0.45}s` }}
                />
              </span>
              <span
                className={`font-mono text-[0.625rem] tracking-wide whitespace-nowrap transition-colors sm:text-[0.6875rem] ${
                  isHovered ? 'text-accent-soft' : 'text-fg-muted'
                }`}
              >
                {node.label}
              </span>
            </span>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
