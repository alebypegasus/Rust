import React, { useRef, useEffect, useState } from 'react';
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useMotionValue,
  useMotionTemplate,
  useInView,
  animate,
  type MotionValue,
} from 'motion/react';
import type { LiveNarrationStatus } from '../hooks/useGeminiLiveNarrator';

export const RUST_SPRING = {
  type: 'spring' as const,
  stiffness: 320,
  damping: 28,
  mass: 0.85,
};

export const RUST_SPRING_SNAPPY = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 30,
  mass: 0.7,
};

export const RUST_SPRING_GENTLE = {
  type: 'spring' as const,
  stiffness: 180,
  damping: 26,
  mass: 1.0,
};

export const RUST_EASE = [0.16, 1, 0.3, 1] as const;

/** Top edge-to-edge spring-physics scroll progress laser bar */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#C2410C] via-[#EA580C] to-[#FB923C] shadow-[0_0_14px_rgba(234,88,12,0.7)] z-50 pointer-events-none"
    />
  );
}

interface MotionRevealProps {
  children: React.ReactNode;
  delay?: number;
  direction?: 'up' | 'left' | 'right' | 'scale';
  className?: string;
}

export function MotionReveal({
  children,
  delay = 0,
  direction = 'up',
  className,
}: MotionRevealProps) {
  const initialState =
    direction === 'left'
      ? { opacity: 0, x: -28, scale: 0.99 }
      : direction === 'right'
      ? { opacity: 0, x: 28, scale: 0.99 }
      : direction === 'scale'
      ? { opacity: 0, scale: 0.95, y: 14 }
      : { opacity: 0, y: 26, scale: 0.992 };

  return (
    <motion.div
      initial={initialState}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.58, delay, ease: RUST_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface StaggerContainerProps {
  children: React.ReactNode;
  className?: string;
  staggerDelay?: number;
}

export function StaggerContainer({
  children,
  className,
  staggerDelay = 0.065,
}: StaggerContainerProps) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 'some' }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: staggerDelay,
            delayChildren: 0.04,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface StaggerItemProps {
  children: React.ReactNode;
  className?: string;
}

export function StaggerItem({ children, className }: StaggerItemProps) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 20, scale: 0.975 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: RUST_SPRING,
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface SpotlightCardProps {
  children: React.ReactNode;
  className?: string;
  glowColor?: string;
  hoverLift?: boolean;
}

/**
 * GPU-accelerated pointer-tracking spotlight card using Framer Motion MotionValues.
 * Causes ZERO React re-renders while moving the pointer!
 */
export function SpotlightCard({
  children,
  className = '',
  glowColor = 'rgba(234, 88, 12, 0.16)',
  hoverLift = true,
}: SpotlightCardProps) {
  const mouseX = useMotionValue(-400);
  const mouseY = useMotionValue(-400);

  const background = useMotionTemplate`radial-gradient(420px circle at ${mouseX}px ${mouseY}px, ${glowColor}, transparent 72%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  const handleMouseLeave = () => {
    mouseX.set(-400);
    mouseY.set(-400);
  };

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      whileHover={hoverLift ? { y: -4, transition: RUST_SPRING_SNAPPY } : undefined}
      className={`group relative overflow-hidden ${className}`}
    >
      <motion.div
        aria-hidden="true"
        style={{ background }}
        className="pointer-events-none absolute inset-0 z-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
      />
      <div className="relative z-10 h-full flex flex-col">{children}</div>
    </motion.div>
  );
}

interface AnimatedCounterProps {
  to: number;
  from?: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  className?: string;
}

/** Smooth Framer Motion spring/tween counter triggered once when scrolled into view */
export function AnimatedCounter({
  to,
  from = 0,
  duration = 1.15,
  prefix = '',
  suffix = '',
  decimals = 0,
  className = '',
}: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 'some' });
  const [display, setDisplay] = useState(
    decimals > 0 ? from.toFixed(decimals) : String(Math.round(from))
  );

  useEffect(() => {
    if (!inView) return;
    const controls = animate(from, to, {
      duration,
      ease: RUST_EASE,
      onUpdate: (latest) => {
        setDisplay(decimals > 0 ? latest.toFixed(decimals) : String(Math.round(latest)));
      },
    });
    return () => controls.stop();
  }, [inView, from, to, duration, decimals]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {prefix}
      {display}
      {suffix}
    </span>
  );
}

/** Smooth scroll-linked parallax wrapper for hero visuals and ambient cards */
export function ScrollParallax({
  children,
  offset = 28,
  className = '',
}: {
  children: React.ReactNode;
  offset?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-offset, offset]);
  const smoothY = useSpring(y, { stiffness: 160, damping: 28 });

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y: smoothY }}>{children}</motion.div>
    </div>
  );
}

const EQUALIZER_WEIGHTS = [0.42, 0.78, 1.0, 0.72, 0.94, 0.58, 0.85];

function EqualizerBar({
  level,
  weight,
  status,
}: {
  level: MotionValue<number>;
  weight: number;
  status: LiveNarrationStatus;
}) {
  const scaleY = useTransform(level, (v) => {
    if (status === 'speaking') {
      return Math.max(0.22, Math.min(1, v * weight * 1.6 + 0.2));
    }
    if (status === 'connecting' || status === 'mic_listening') {
      return 0.44;
    }
    return 0.18;
  });

  const barColor =
    status === 'error'
      ? 'bg-red-500'
      : status === 'speaking' || status === 'connecting' || status === 'mic_listening'
      ? 'bg-[#EA580C]'
      : 'bg-zinc-400 dark:bg-zinc-600';

  return (
    <motion.span
      style={{ scaleY, transformOrigin: '50% 50%' }}
      className={`w-[3px] h-4 rounded-full transition-colors duration-200 ${barColor}`}
    />
  );
}

export const LiveEqualizer = React.memo(function LiveEqualizer({
  level,
  status,
}: {
  level: MotionValue<number>;
  status: LiveNarrationStatus;
}) {
  return (
    <div
      aria-hidden="true"
      className="flex items-center gap-[3px] h-7 px-2 rounded-lg bg-zinc-900/5 dark:bg-white/[0.06] shrink-0"
    >
      {EQUALIZER_WEIGHTS.map((w, i) => (
        <EqualizerBar key={i} level={level} weight={w} status={status} />
      ))}
    </div>
  );
});
