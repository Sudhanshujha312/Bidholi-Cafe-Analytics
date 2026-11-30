import React, { useRef, useState } from 'react';
import { ArrowUpRight, Check, Plus } from 'lucide-react';
import { MenuItem } from '../types/cafe';
import { formatINR, resolveApiFallbackImage, resolveMenuImage } from '../utils/format';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface Interactive3DProductProps {
  item: MenuItem;
  isAdded: boolean;
  onAdd: (item: MenuItem, sourceEl: HTMLElement | null) => void;
  onInspect: (item: MenuItem) => void;
  onHoverCategory?: (category: string | null) => void;
}

export const Interactive3DProduct: React.FC<Interactive3DProductProps> = ({
  item,
  isAdded,
  onAdd,
  onInspect,
  onHoverCategory,
}) => {
  const cardRef = useRef<HTMLElement>(null);
  const imgBoxRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const [state, setState] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, hovered: false });

  const isAvailable = Boolean(item.available);
  const primaryImg = resolveMenuImage(item.name, item.image);
  const secondaryImg = resolveApiFallbackImage(item.image);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (reducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setState({
      rx: (0.5 - py) * 7,
      ry: (px - 0.5) * 8,
      gx: px * 100,
      gy: py * 100,
      hovered: true,
    });
  };

  const handlePointerEnter = () => {
    onHoverCategory?.(item.category);
  };

  const handlePointerLeave = () => {
    setState({ rx: 0, ry: 0, gx: 50, gy: 50, hovered: false });
    onHoverCategory?.(null);
  };

  return (
    <article
      ref={cardRef}
      data-cursor="product"
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      style={{
        transform: reducedMotion
          ? undefined
          : `perspective(1000px) rotateX(${state.rx}deg) rotateY(${state.ry}deg) translateZ(${state.hovered ? 12 : 0}px) scale(${state.hovered ? 1.015 : 1})`,
        boxShadow: state.hovered
          ? `${-state.ry * 2.2}px ${state.rx * 2.2 + 18}px 38px rgba(18, 14, 12, 0.24)`
          : '0 6px 20px rgba(18, 14, 12, 0.08)',
        transition: state.hovered
          ? 'transform 90ms ease-out, box-shadow 120ms ease-out'
          : 'transform 300ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 300ms ease',
      }}
      className="relative bg-white border border-[#E4DDD2] rounded-xl overflow-hidden flex flex-col group"
    >
      {/* Cursor lighting highlight */}
      {!reducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-200"
          style={{
            opacity: state.hovered ? 1 : 0,
            background: `radial-gradient(280px circle at ${state.gx}% ${state.gy}%, rgba(224, 159, 90, 0.16), transparent 65%)`,
          }}
        />
      )}

      {/* Clickable Visual Frame */}
      <button
        type="button"
        data-no-magnetic="true"
        onClick={() => onInspect(item)}
        className="text-left focus-visible:outline-none"
        aria-label={`Inspect ${item.name} details`}
      >
        <div
          ref={imgBoxRef}
          className="aspect-[4/3] w-full bg-[#EFEAE0] overflow-hidden relative"
        >
          <img
            src={primaryImg}
            alt={item.name}
            referrerPolicy="no-referrer"
            loading="lazy"
            onError={(e) => {
              const target = e.currentTarget;
              if (secondaryImg && target.src !== secondaryImg) {
                target.src = secondaryImg;
              } else {
                target.style.display = 'none';
              }
            }}
            style={{
              transform: reducedMotion
                ? undefined
                : `scale(${state.hovered ? 1.06 : 1}) translate3d(${-state.ry * 0.8}px, ${state.rx * 0.8}px, 0)`,
              transition: 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
            className="w-full h-full object-cover"
          />

          <div
            className={`absolute bottom-3 right-3 px-2.5 py-1 rounded-md bg-[#120E0C]/80 text-[#F7F4EE] text-xs font-medium inline-flex items-center gap-1 transition-opacity duration-200 ${
              state.hovered ? 'opacity-100' : 'opacity-0 sm:group-focus-within:opacity-100'
            }`}
          >
            <span>Inspect</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </div>
        </div>
      </button>

      <div className="relative z-10 p-6 flex-1 flex flex-col justify-between gap-5">
        <div>
          <div className="flex items-center justify-between text-xs text-[#6B5F55]">
            <span className="uppercase tracking-wider font-medium text-[#9A5018]">
              {item.category}
            </span>
            <span>{isAvailable ? 'Available' : 'Sold Out'}</span>
          </div>
          <button
            type="button"
            onClick={() => onInspect(item)}
            className="mt-1.5 text-left block w-full"
          >
            <h3 className="text-xl font-semibold text-[#1A1512] group-hover:text-[#9A5018] transition-colors">
              {item.name}
            </h3>
          </button>
          <p className="mt-2 text-sm text-[#5E544C] leading-relaxed">{item.description}</p>
        </div>

        <div className="pt-4 border-t border-[#EFEAE0] flex items-center justify-between gap-4">
          <span className="font-mono-tabular text-xl font-semibold text-[#1A1512]">
            {formatINR(item.price)}
          </span>
          <button
            type="button"
            data-magnetic="true"
            disabled={!isAvailable}
            onClick={() => onAdd(item, imgBoxRef.current)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              isAdded
                ? 'bg-[#15803D] text-white'
                : 'bg-[#1A1512] text-[#F7F4EE] hover:bg-[#B45309] disabled:opacity-50'
            }`}
          >
            {isAdded ? (
              <>
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>Added</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Add to Cart</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
};
