import React from 'react';
import { motion, useScroll, useSpring, useTransform, type MotionValue } from 'motion/react';
import type { LiveNarrationStatus } from '../hooks/useGeminiLiveNarrator';

export const RUST_SPRING = {
  type: 'spring' as const,
  stiffness: 320,
  damping: 30,
  mass: 0.85,
};

export const RUST_EASE = [0.16, 1, 0.3, 1] as const;

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#C2410C] via-[#EA580C] to-[#FB923C] shadow-[0_0_10px_rgba(234,88,12,0.55)] z-50 pointer-events-none"
    />
  );
}

interface MotionRevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}

export function MotionReveal({ children, delay = 0, className }: MotionRevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.5, delay, ease: RUST_EASE }}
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
  staggerDelay = 0.06,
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
        hidden: { opacity: 0, y: 16 },
        visible: {
          opacity: 1,
          y: 0,
          transition: RUST_SPRING,
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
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
