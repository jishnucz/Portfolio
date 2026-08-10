import { motion, useReducedMotion } from 'framer-motion';
import Icon from '../ui/Icon';

const layers = [
  { id: 'teacher', label: 'Teacher / Student', detail: 'Role-scoped entry point', icon: 'Presentation' },
  { id: 'frontend', label: 'React Frontend', detail: 'Dashboards, quiz UI, resources', icon: 'Component' },
  { id: 'backend', label: 'Node / Express Backend', detail: 'REST APIs, auth, RBAC, grading', icon: 'Route' },
  { id: 'database', label: 'MongoDB', detail: 'Users, classes, submissions, results', icon: 'Database' },
];

/**
 * LearnArena system architecture: the request path down the stack on the left,
 * the WebSocket layer running alongside it on the right.
 */
export default function ArchitectureDiagram({ channels = [] }) {
  const prefersReduced = useReducedMotion();

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-5">
      {/* Request path */}
      <div>
        <span className="mono-label mb-4 block">Request path</span>

        <ol>
          {layers.map((layer, index) => (
            <li key={layer.id}>
              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.6 }}
                transition={{ duration: 0.45, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center gap-3.5 rounded-xl border border-hair bg-panel/70 p-3.5 transition-colors hover:border-accent/30"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-hair-strong bg-ink-soft text-accent">
                  <Icon name={layer.icon} className="h-[1.05rem] w-[1.05rem]" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-fg">{layer.label}</span>
                  <span className="mt-0.5 block text-xs text-fg-dim">{layer.detail}</span>
                </span>
              </motion.div>

              {index < layers.length - 1 && (
                <span className="ml-[2.05rem] flex h-6 items-center" aria-hidden="true">
                  <span className="relative h-full w-px bg-hair-strong">
                    <span
                      className={`absolute inset-x-[-2px] top-1/2 h-1 w-[5px] -translate-y-1/2 rounded-full bg-accent ${
                        prefersReduced ? '' : 'animate-pulse-soft'
                      }`}
                      style={{ animationDelay: `${index * 0.4}s` }}
                    />
                  </span>
                </span>
              )}
            </li>
          ))}
        </ol>
      </div>

      {/* Realtime layer */}
      <div>
        <span className="mono-label mb-4 block">WebSocket layer</span>

        <div className="relative h-[calc(100%-2.25rem)] overflow-hidden rounded-xl border border-accent/25 bg-gradient-to-b from-accent/[0.07] to-transparent p-4">
          <div className="flex items-center gap-2.5 border-b border-hair pb-3">
            <span className="relative flex h-2 w-2">
              <span
                className={`absolute inline-flex h-full w-full rounded-full bg-accent ${
                  prefersReduced ? '' : 'animate-pulse-soft'
                }`}
              />
            </span>
            <span className="font-mono text-[0.6875rem] tracking-wide text-accent-soft">
              persistent duplex connection
            </span>
          </div>

          <ul className="mt-3.5 space-y-2.5">
            {channels.map((channel, index) => (
              <motion.li
                key={channel}
                initial={prefersReduced ? false : { opacity: 0, x: 10 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.6 }}
                transition={{ duration: 0.4, delay: 0.15 + index * 0.1 }}
                className="flex items-center gap-3 rounded-lg border border-hair bg-panel/60 px-3 py-2.5"
              >
                <span className="font-mono text-xs text-accent" aria-hidden="true">
                  ⇅
                </span>
                <span className="text-xs text-fg-muted">{channel}</span>
              </motion.li>
            ))}
          </ul>

          <p className="mt-4 text-[0.6875rem] leading-relaxed text-fg-dim">
            Concurrent multi-user sessions with low latency, scoped by role-based access control.
          </p>
        </div>
      </div>
    </div>
  );
}
