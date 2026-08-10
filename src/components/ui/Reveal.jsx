import { motion, useReducedMotion } from 'framer-motion';

/**
 * Scroll-reveal wrapper. Every animated section on the site goes through this
 * one component so the motion vocabulary stays consistent — and so that
 * prefers-reduced-motion is honoured in exactly one place.
 */
export default function Reveal({
  children,
  delay = 0,
  y = 20,
  x = 0,
  duration = 0.6,
  once = true,
  // Kept low on purpose: a tall block (an expanded experience card on a phone)
  // can be taller than the viewport, so a high ratio may never be reachable and
  // the content would stay invisible.
  amount = 0.15,
  as = 'div',
  className,
  ...rest
}) {
  const prefersReduced = useReducedMotion();
  const MotionTag = motion[as] ?? motion.div;

  if (prefersReduced) {
    const Tag = as;
    return (
      <Tag className={className} {...rest}>
        {children}
      </Tag>
    );
  }

  return (
    <MotionTag
      className={className}
      initial={{ opacity: 0, y, x }}
      whileInView={{ opacity: 1, y: 0, x: 0 }}
      viewport={{ once, amount }}
      transition={{ duration, delay, ease: [0.22, 1, 0.36, 1] }}
      {...rest}
    >
      {children}
    </MotionTag>
  );
}

/** Staggers direct children of a list/grid. Pair with `RevealItem`. */
export function RevealGroup({
  children,
  className,
  stagger = 0.08,
  delay = 0,
  amount = 0.1,
  as = 'div',
  ...rest
}) {
  const prefersReduced = useReducedMotion();
  const MotionTag = motion[as] ?? motion.div;

  if (prefersReduced) {
    const Tag = as;
    return (
      <Tag className={className} {...rest}>
        {children}
      </Tag>
    );
  }

  return (
    <MotionTag
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount }}
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: stagger, delayChildren: delay } },
      }}
      {...rest}
    >
      {children}
    </MotionTag>
  );
}

export const revealItemVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
};

export function RevealItem({ children, className = '', as = 'div', ...rest }) {
  const prefersReduced = useReducedMotion();
  const MotionTag = motion[as] ?? motion.div;

  // `min-w-0` because these are almost always grid/flex children, whose default
  // `min-width: auto` would let truncated text push the track past its column.
  const classes = `min-w-0 ${className}`;

  if (prefersReduced) {
    const Tag = as;
    return (
      <Tag className={classes} {...rest}>
        {children}
      </Tag>
    );
  }

  return (
    <MotionTag className={classes} variants={revealItemVariants} {...rest}>
      {children}
    </MotionTag>
  );
}
