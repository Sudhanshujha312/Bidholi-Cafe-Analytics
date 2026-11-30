import React from 'react';
import { motion } from 'motion/react';
import { useCart } from '../context/CartContext';

export const FlyToCartOverlay: React.FC = () => {
  const { flyParticles, dismissFlyParticle } = useCart();

  if (flyParticles.length === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[65]" aria-hidden="true">
      {flyParticles.map((p) => {
        const midX = (p.startX + p.endX) / 2;
        const midY = Math.min(p.startY, p.endY) - 70;

        return (
          <motion.div
            key={p.id}
            initial={{
              x: p.startX - 24,
              y: p.startY - 24,
              scale: 1,
              opacity: 1,
            }}
            animate={{
              x: [p.startX - 24, midX - 20, p.endX - 14],
              y: [p.startY - 24, midY, p.endY - 14],
              scale: [1, 0.85, 0.32],
              opacity: [1, 0.95, 0.25],
            }}
            transition={{
              duration: 0.46,
              ease: [0.22, 1, 0.36, 1],
            }}
            onAnimationComplete={() => dismissFlyParticle(p.id)}
            className="fixed top-0 left-0 w-12 h-12 rounded-xl overflow-hidden border-2 border-[#E09F5A] shadow-xl bg-[#1A1512]"
          >
            <img
              src={p.image}
              alt=""
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </motion.div>
        );
      })}
    </div>
  );
};
