import React from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Coffee, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatINR } from '../utils/format';
import { AnimatedNumber } from '../components/AnimatedNumber';
import { usePageMeta } from '../hooks/usePageMeta';
import { useReducedMotion } from '../hooks/useReducedMotion';

export const CartPage: React.FC = () => {
  usePageMeta(
    'Order Counter & Cart — Bidholi Cafe',
    'Review your curated Bidholi Cafe order composition with animated totals before proceeding to checkout.',
  );

  const { items, totalItems, subtotal, incrementItem, decrementItem, removeItem } = useCart();
  const reducedMotion = useReducedMotion();

  return (
    <div className="min-h-screen bg-[#F7F4EE] text-[#1A1512] pt-24 pb-24 px-4 sm:px-8 relative overflow-hidden">
      {/* Subtle layered café counter background accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-0 h-80 bg-gradient-to-b from-[#1A1411] via-[#261D17]/20 to-transparent opacity-15"
      />

      <div className="max-w-[1160px] mx-auto relative z-10 space-y-10">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#E4DDD2]">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[#9A5018]">
              Room 03 · Order Counter
            </p>
            <h1 className="mt-2 font-display text-3xl sm:text-5xl font-semibold text-[#1A1512]">
              Your Order Composition
            </h1>
            <p className="mt-2 text-base text-[#5E544C]">
              These are the items currently being prepared for your order.
            </p>
          </div>
          <Link
            to="/menu"
            className="text-sm font-semibold text-[#9A5018] hover:text-[#7A3D10] whitespace-nowrap"
          >
            + Add More from Menu
          </Link>
        </header>

        {items.length === 0 ? (
          <div className="bg-white border border-[#E4DDD2] rounded-2xl p-12 text-center max-w-xl mx-auto">
            <div className="w-14 h-14 rounded-2xl bg-[#F4EFE6] text-[#9A5018] flex items-center justify-center mx-auto mb-4">
              <ShoppingBag className="w-7 h-7" aria-hidden="true" />
            </div>
            <h2 className="font-display text-2xl font-semibold text-[#1A1512]">
              Your order tray is empty
            </h2>
            <p className="mt-2 text-sm text-[#5E544C]">
              Step over to the Bidholi Cafe menu counter to select coffee, tea, or fresh snacks.
            </p>
            <Link
              to="/menu"
              className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#1A1512] text-[#F7F4EE] text-sm font-semibold hover:bg-[#B45309] transition-colors"
            >
              <span>Visit Menu Counter</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Layered Spatial Order Stack */}
            <div className="lg:col-span-8 space-y-4">
              <AnimatePresence initial={false}>
                {items.map((item, idx) => (
                  <motion.article
                    key={item.id}
                    layout={!reducedMotion}
                    initial={reducedMotion ? undefined : { opacity: 0, y: 18, scale: 0.98 }}
                    animate={reducedMotion ? undefined : { opacity: 1, y: 0, scale: 1 }}
                    exit={reducedMotion ? undefined : { opacity: 0, x: -48, scale: 0.95 }}
                    transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                    whileHover={reducedMotion ? undefined : { y: -3 }}
                    className="bg-white border border-[#E4DDD2] rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-5 shadow-sm"
                  >
                    <div className="relative w-full sm:w-28 aspect-[4/3] sm:aspect-square rounded-lg overflow-hidden bg-[#EFEAE0] shrink-0 border border-[#E4DDD2]">
                      <img
                        src={item.image}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 text-xs text-[#6B5F55]">
                        <span className="font-mono-tabular">0{idx + 1}</span>
                        <span aria-hidden="true">·</span>
                        <span className="uppercase tracking-wider text-[#9A5018] font-medium">
                          {item.category}
                        </span>
                      </div>
                      <h2 className="mt-1 text-xl font-semibold text-[#1A1512] truncate">
                        {item.name}
                      </h2>
                      <p className="mt-1 text-xs font-mono-tabular text-[#5E544C]">
                        Unit Price: {formatINR(item.price)}
                      </p>
                    </div>

                    <div className="w-full sm:w-auto flex items-center justify-between sm:justify-end gap-5 pt-3 sm:pt-0 border-t sm:border-t-0 border-[#EFEAE0]">
                      <div className="flex items-center gap-2 bg-[#F7F4EE] border border-[#E4DDD2] rounded-lg p-1">
                        <button
                          type="button"
                          onClick={() => decrementItem(item.id)}
                          aria-label={`Decrease ${item.name} quantity`}
                          className="w-8 h-8 rounded-md bg-white border border-[#E4DDD2] flex items-center justify-center hover:bg-[#EFEAE0] transition-colors"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="font-mono-tabular text-sm font-semibold w-7 text-center">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => incrementItem(item.id)}
                          aria-label={`Increase ${item.name} quantity`}
                          className="w-8 h-8 rounded-md bg-white border border-[#E4DDD2] flex items-center justify-center hover:bg-[#EFEAE0] transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-right min-w-[84px]">
                        <p className="font-mono-tabular text-lg font-semibold text-[#1A1512]">
                          <AnimatedNumber
                            value={item.price * item.quantity}
                            formatter={(v) => formatINR(Math.round(v))}
                            durationMs={320}
                          />
                        </p>
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          className="mt-1 text-xs text-[#8C3B2B] hover:text-[#6B2518] inline-flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </motion.article>
                ))}
              </AnimatePresence>
            </div>

            {/* Sticky Order Ticket Summary */}
            <aside className="lg:col-span-4 bg-[#1A1512] text-[#F7F4EE] rounded-2xl p-7 border border-[#342A23] sticky top-24 space-y-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono-tabular uppercase tracking-wider text-[#E09F5A]">
                  Order Ledger Preview
                </span>
                <Coffee className="w-4 h-4 text-[#E09F5A]" aria-hidden="true" />
              </div>

              <div className="space-y-3 text-sm border-y border-[#342A23] py-4">
                <div className="flex justify-between text-[#C8BCAE]">
                  <span>Total Items</span>
                  <span className="font-mono-tabular font-semibold text-[#F7F4EE]">{totalItems}</span>
                </div>
                <div className="flex justify-between text-[#C8BCAE]">
                  <span>Subtotal</span>
                  <span className="font-mono-tabular font-semibold text-[#F7F4EE]">
                    <AnimatedNumber value={subtotal} formatter={(v) => formatINR(Math.round(v))} />
                  </span>
                </div>
                <div className="flex justify-between text-base font-semibold pt-2 border-t border-[#342A23]">
                  <span>Order Total</span>
                  <span className="font-mono-tabular text-[#E09F5A]">
                    <AnimatedNumber value={subtotal} formatter={(v) => formatINR(Math.round(v))} />
                  </span>
                </div>
              </div>

              <Link
                to="/checkout"
                className="w-full py-3.5 px-5 rounded-xl bg-[#D48C46] text-[#120E0C] text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#E09F5A] transition-colors"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
};
