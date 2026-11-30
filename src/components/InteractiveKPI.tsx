import React, { useRef, useState } from 'react';
import { LucideIcon } from 'lucide-react';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface InteractiveKPIProps {
  label: string;
  valueNode: React.ReactNode;
  insight: string;
  icon: LucideIcon;
  sparkValues?: number[];
  isActive?: boolean;
  onClick?: () => void;
  onHoverChange?: (hovered: boolean) => void;
}

export const InteractiveKPI: React.FC<InteractiveKPIProps> = ({
  label,
  valueNode,
  insight,
  icon: Icon,
  sparkValues = [],
  isActive = false,
  onClick,
  onHoverChange,
}) => {
  const cardRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, hovered: false });

  const handlePointerEnter = () => {
    onHoverChange?.(true);
    if (!reducedMotion) {
      setTilt((prev) => ({ ...prev, hovered: true }));
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (reducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 5.5,
      ry: (px - 0.5) * 6.5,
      gx: px * 100,
      gy: py * 100,
      hovered: true,
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, hovered: false });
    onHoverChange?.(false);
  };

  const maxSpark = Math.max(1, ...sparkValues);

  return (
    <article
      ref={cardRef}
      data-cursor="kpi"
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onFocus={() => onHoverChange?.(true)}
      onBlur={() => onHoverChange?.(false)}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      style={{
        transform: reducedMotion
          ? undefined
          : `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateZ(${tilt.hovered ? 6 : 0}px)`,
        transition: tilt.hovered
          ? 'transform 90ms ease-out, border-color 180ms ease'
          : 'transform 280ms cubic-bezier(0.16, 1, 0.3, 1), border-color 180ms ease',
      }}
      className={`relative overflow-hidden bg-white rounded-xl p-6 border ${
        isActive ? 'border-[#B45309] ring-1 ring-[#B45309]/30' : 'border-[#E4DDD2]'
      } ${onClick ? 'cursor-pointer' : ''}`}
    >
      {/* Subtle cursor-tracked studio sheen */}
      {!reducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-200"
          style={{
            opacity: tilt.hovered ? 1 : 0,
            background: `radial-gradient(240px circle at ${tilt.gx}% ${tilt.gy}%, rgba(212, 140, 70, 0.12), transparent 65%)`,
          }}
        />
      )}

      <div className="relative z-10 flex items-center justify-between gap-3">
        <span className="text-xs font-medium tracking-wide text-[#5E544C] uppercase">
          {label}
        </span>
        <span className="w-8 h-8 rounded-lg bg-[#F4EFE6] text-[#9A5018] flex items-center justify-center shrink-0">
          <Icon className="w-4 h-4" aria-hidden="true" />
        </span>
      </div>

      <div className="relative z-10 mt-3 flex items-end justify-between gap-4">
        <p className="text-2xl md:text-3xl font-semibold text-[#1A1512] font-mono-tabular tracking-tight truncate">
          {valueNode}
        </p>

        {sparkValues.length > 1 && (
          <div className="flex items-end gap-[3px] h-7 shrink-0" aria-hidden="true">
            {sparkValues.slice(-8).map((val, idx) => (
              <span
                key={idx}
                className="w-1.5 rounded-t-sm transition-all duration-300"
                style={{
                  height: `${Math.max(18, Math.round((val / maxSpark) * 100))}%`,
                  backgroundColor:
                    idx === sparkValues.slice(-8).length - 1 ? '#B45309' : '#D9CFC1',
                }}
              />
            ))}
          </div>
        )}
      </div>

      <p className="relative z-10 mt-2 text-xs text-[#6B5F55] truncate">{insight}</p>
    </article>
  );
};
