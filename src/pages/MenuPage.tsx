import React, { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { getMenu } from '../services/api';
import { MenuItem } from '../types/cafe';
import { useCart } from '../context/CartContext';
import { formatINR, resolveApiFallbackImage, resolveMenuImage } from '../utils/format';
import { Interactive3DProduct } from '../components/Interactive3DProduct';
import { ParallaxSection } from '../components/ParallaxSection';
import { usePageMeta } from '../hooks/usePageMeta';
import { useReducedMotion } from '../hooks/useReducedMotion';

const MenuCounterScene = lazy(() =>
  import('../three/MenuCounterScene').then((m) => ({ default: m.MenuCounterScene })),
);

const CATEGORIES = ['All', 'Coffee', 'Tea', 'Food', 'Snacks', 'Dessert'] as const;

export const MenuPage: React.FC = () => {
  usePageMeta(
    'Menu Counter — Bidholi Cafe',
    'Explore Bidholi Cafe Coffee, Tea, Food, Snacks, and Dessert in an interactive spatial café counter.',
  );

  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
  const [recentlyAddedId, setRecentlyAddedId] = useState<number | null>(null);
  const [inspectItem, setInspectItem] = useState<MenuItem | null>(null);
  const [inspectQty, setInspectQty] = useState(1);

  const inspectImgRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const { addItem, totalItems, subtotal, openDrawer } = useCart();

  useEffect(() => {
    let active = true;
    getMenu().then((res) => {
      if (active) {
        setMenu(res.data);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const filteredMenu = useMemo(() => {
    if (selectedCategory === 'All') return menu;
    return menu.filter(
      (item) => item.category.toLowerCase() === selectedCategory.toLowerCase(),
    );
  }, [menu, selectedCategory]);

  const handleAdd = (item: MenuItem, quantity = 1, sourceEl?: HTMLElement | null) => {
    addItem(item, quantity, sourceEl);
    setRecentlyAddedId(item.id);
    window.setTimeout(() => {
      setRecentlyAddedId((prev) => (prev === item.id ? null : prev));
    }, 1100);
  };

  const openInspect = (item: MenuItem) => {
    setInspectItem(item);
    setInspectQty(1);
  };

  const ambientCategory = hoveredCategory ?? selectedCategory;

  return (
    <div className="min-h-screen bg-[#F7F4EE] text-[#1A1512]">
      {/* Room 02 Spatial Counter Header with Lightweight WebGL Atmosphere */}
      <section className="relative bg-[#16110E] text-[#F7F4EE] pt-24 pb-12 overflow-hidden border-b border-[#2E241E]">
        <div className="absolute inset-0 opacity-65 pointer-events-none">
          <Suspense fallback={null}>
            <MenuCounterScene activeCategory={ambientCategory} />
          </Suspense>
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#120E0C]/90 via-[#120E0C]/65 to-transparent"
        />

        <div className="relative z-10 max-w-[1320px] mx-auto px-4 sm:px-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <ParallaxSection speed="slow">
            <p className="text-xs font-medium uppercase tracking-wider text-[#E09F5A]">
              Room 02 · Café Counter &amp; Menu Wall
            </p>
            <h1 className="mt-2 font-display text-3xl sm:text-5xl font-semibold text-[#F7F4EE]">
              Bidholi Cafe Menu
            </h1>
            <p className="mt-2 text-base text-[#C8BCAE] max-w-xl">
              Hover to tilt each item in space, click any product for a closer look, or add directly to watch your selection fly to the order counter.
            </p>
          </ParallaxSection>

          {totalItems > 0 && (
            <button
              type="button"
              data-magnetic="true"
              onClick={openDrawer}
              className="inline-flex items-center gap-3 px-5 py-3 rounded-xl bg-[#D48C46] text-[#120E0C] text-sm font-semibold hover:bg-[#E09F5A] transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              <span>Order Tray ({totalItems})</span>
              <span className="font-mono-tabular font-bold">{formatINR(subtotal)}</span>
            </button>
          )}
        </div>
      </section>

      {/* Layered Category Parallax Bar + Product Showcase */}
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 py-12 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Filter menu by category"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#EAE3D8] rounded-lg"
          >
            {CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={selectedCategory === category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  selectedCategory === category
                    ? 'bg-white text-[#1A1512] shadow-sm'
                    : 'text-[#5E544C] hover:text-[#1A1512]'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          <p className="text-xs font-mono-tabular text-[#6B5F55]">
            Showing {filteredMenu.length} {selectedCategory === 'All' ? 'curated items' : `${selectedCategory} items`}
          </p>
        </div>

        {/* Spatial Menu Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-96 rounded-xl bg-[#EAE3D8] animate-pulse" />
            ))}
          </div>
        ) : filteredMenu.length === 0 ? (
          <div className="bg-white border border-[#E4DDD2] rounded-xl p-12 text-center">
            <p className="font-display text-xl font-semibold">No items found in {selectedCategory}</p>
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className="mt-4 px-4 py-2 rounded-lg bg-[#1A1512] text-[#F7F4EE] text-sm font-medium"
            >
              Show All Items
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredMenu.map((item, idx) => (
              <ParallaxSection
                key={item.id}
                speed={idx % 3 === 1 ? 'fast' : idx % 3 === 2 ? 'medium' : 'slow'}
              >
                <Interactive3DProduct
                  item={item}
                  isAdded={recentlyAddedId === item.id}
                  onAdd={(it, el) => handleAdd(it, 1, el)}
                  onInspect={openInspect}
                  onHoverCategory={setHoveredCategory}
                />
              </ParallaxSection>
            ))}
          </div>
        )}
      </div>

      {/* Detailed Spatial Product Inspection Stage */}
      <AnimatePresence>
        {inspectItem && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label={`${inspectItem.name} product details`}
          >
            <motion.div
              initial={reducedMotion ? undefined : { opacity: 0 }}
              animate={reducedMotion ? undefined : { opacity: 1 }}
              exit={reducedMotion ? undefined : { opacity: 0 }}
              onClick={() => setInspectItem(null)}
              className="fixed inset-0 bg-[#120E0C]/75"
            />

            <motion.div
              initial={reducedMotion ? undefined : { opacity: 0, scale: 0.94, y: 18 }}
              animate={reducedMotion ? undefined : { opacity: 1, scale: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-full max-w-3xl bg-[#F7F4EE] text-[#1A1512] rounded-2xl overflow-hidden border border-[#E4DDD2] shadow-2xl grid grid-cols-1 md:grid-cols-12"
            >
              <button
                type="button"
                onClick={() => setInspectItem(null)}
                aria-label="Close product view"
                className="absolute top-4 right-4 z-20 p-2 rounded-full bg-white/90 text-[#1A1512] hover:bg-white shadow"
              >
                <X className="w-4 h-4" />
              </button>

              <div
                ref={inspectImgRef}
                className="md:col-span-6 aspect-[4/3] md:aspect-auto bg-[#EFEAE0] overflow-hidden"
              >
                <img
                  src={resolveMenuImage(inspectItem.name, inspectItem.image)}
                  alt={inspectItem.name}
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    const fallback = resolveApiFallbackImage(inspectItem.image);
                    if (fallback && e.currentTarget.src !== fallback) {
                      e.currentTarget.src = fallback;
                    }
                  }}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="md:col-span-6 p-7 flex flex-col justify-between gap-6">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-[#9A5018]">
                    {inspectItem.category}
                  </p>
                  <h2 className="mt-1.5 font-display text-3xl font-semibold text-[#1A1512]">
                    {inspectItem.name}
                  </h2>
                  <p className="mt-3 text-sm text-[#5E544C] leading-relaxed">
                    {inspectItem.description}
                  </p>
                  <p className="mt-5 font-mono-tabular text-2xl font-semibold text-[#1A1512]">
                    {formatINR(inspectItem.price)}
                  </p>
                </div>

                <div className="space-y-4 pt-4 border-t border-[#E4DDD2]">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-[#5E544C]">Quantity</span>
                    <div className="flex items-center gap-2 bg-white border border-[#D8CFC2] rounded-lg p-1">
                      <button
                        type="button"
                        onClick={() => setInspectQty((q) => Math.max(1, q - 1))}
                        aria-label="Decrease quantity"
                        className="w-8 h-8 rounded-md hover:bg-[#F4EFE6] flex items-center justify-center"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="font-mono-tabular text-sm font-semibold w-7 text-center">
                        {inspectQty}
                      </span>
                      <button
                        type="button"
                        onClick={() => setInspectQty((q) => q + 1)}
                        aria-label="Increase quantity"
                        className="w-8 h-8 rounded-md hover:bg-[#F4EFE6] flex items-center justify-center"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      handleAdd(inspectItem, inspectQty, inspectImgRef.current);
                      setInspectItem(null);
                    }}
                    className="w-full py-3 px-5 rounded-xl bg-[#B45309] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#9A4507] transition-colors"
                  >
                    {recentlyAddedId === inspectItem.id ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Added to Order</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="w-4 h-4" />
                        <span>
                          Add to Cart · {formatINR(inspectItem.price * inspectQty)}
                        </span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
