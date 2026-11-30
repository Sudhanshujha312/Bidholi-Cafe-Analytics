import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface ParallaxSectionProps {
  children: React.ReactNode;
  speed?: 'slow' | 'medium' | 'fast';
  className?: string;
}

export const ParallaxSection: React.FC<ParallaxSectionProps> = ({
  children,
  speed = 'medium',
  className = '',
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const range = speed === 'slow' ? [22, -22] : speed === 'fast' ? [68, -68] : [42, -42];
  const cursorShift = speed === 'slow' ? 1.8 : speed === 'fast' ? 6.5 : 4;
  const y = useTransform(scrollYProgress, [0, 1], reducedMotion ? [0, 0] : range);

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y }}>
        <div
          style={
            reducedMotion
              ? undefined
              : {
                  transform: `translate3d(calc(var(--cursor-nx, 0) * ${cursorShift}px), calc(var(--cursor-ny, 0) * ${cursorShift}px), 0)`,
                }
          }
        >
          {children}
        </div>
      </motion.div>
    </div>
  );
};

