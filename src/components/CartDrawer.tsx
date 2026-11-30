import React from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatINR } from '../utils/format';
import { AnimatedNumber } from './AnimatedNumber';

export const CartDrawer: React.FC = () => {
  const {
    items,
    subtotal,
    isDrawerOpen,
    closeDrawer,
    incrementItem,
    decrementItem,
    removeItem,
  } = useCart();

  if (!isDrawerOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Order Cart"
    >
      <div
        className="fixed inset-0 bg-black/55 transition-opacity"
        onClick={closeDrawer}
        aria-hidden="true"
      />

      <aside className="relative w-full max-w-md bg-[#F7F4EE] text-[#1A1512] h-full flex flex-col border-l border-[#E4DDD2] shadow-2xl z-10">
        <div className="px-6 py-4 border-b border-[#E4DDD2] bg-white flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold">Order Counter</h2>
            <p className="text-xs text-[#6B5F55]">
              Items currently being prepared for your order
            </p>
          </div>

          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close cart drawer"
            className="p-2 rounded-lg text-[#5E544C] hover:text-[#1A1512] hover:bg-[#F4EFE6] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-12 h-12 rounded-xl bg-[#EAE3D8] text-[#9A5018] flex items-center justify-center mb-4">
                <ShoppingBag className="w-6 h-6" aria-hidden="true" />
              </div>
              <p className="font-semibold text-base text-[#1A1512]">Your order tray is empty</p>
              <p className="text-sm text-[#5E544C] mt-1 max-w-xs">
                Browse the Bidholi Cafe menu wall to add beverages or snacks.
              </p>
              <Link
                to="/menu"
                onClick={closeDrawer}
                className="mt-5 px-5 py-2.5 rounded-lg bg-[#1A1512] text-[#F7F4EE] text-sm font-semibold hover:bg-[#312822] transition-colors"
              >
                Explore Menu
              </Link>
            </div>
          ) : (
            <ul className="space-y-3">
              <AnimatePresence initial={false}>
                {items.map((item) => (
                  <motion.li
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: 40, scale: 0.96 }}
                    transition={{ duration: 0.22 }}
                    className="bg-white border border-[#E4DDD2] rounded-xl p-3.5 flex gap-3.5 items-center shadow-sm"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className="w-16 h-16 rounded-lg object-cover bg-[#EAE3D8] shrink-0 border border-[#E4DDD2]"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-[#1A1512] truncate">{item.name}</p>
                      <p className="text-xs text-[#5E544C] mt-0.5 font-mono-tabular">
                        {formatINR(item.price)} each
                      </p>
                      <div className="mt-2 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => decrementItem(item.id)}
                          aria-label={`Decrease ${item.name} quantity`}
                          className="w-7 h-7 rounded-md border border-[#D8CFC2] bg-[#F7F4EE] flex items-center justify-center hover:bg-[#EFEAE0]"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="font-mono-tabular text-sm font-medium w-6 text-center">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => incrementItem(item.id)}
                          aria-label={`Increase ${item.name} quantity`}
                          className="w-7 h-7 rounded-md border border-[#D8CFC2] bg-[#F7F4EE] flex items-center justify-center hover:bg-[#EFEAE0]"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-mono-tabular text-sm font-semibold text-[#1A1512]">
                        {formatINR(item.price * item.quantity)}
                      </p>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="mt-2 text-xs text-[#8C3B2B] hover:text-[#6B2518] inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="px-6 py-4 border-t border-[#E4DDD2] bg-white space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#5E544C]">Subtotal</span>
              <span className="font-mono-tabular font-medium">
                <AnimatedNumber value={subtotal} formatter={(v) => formatINR(Math.round(v))} />
              </span>
            </div>
            <div className="flex items-center justify-between text-base font-semibold">
              <span>Total</span>
              <span className="font-mono-tabular text-[#B45309]">
                <AnimatedNumber value={subtotal} formatter={(v) => formatINR(Math.round(v))} />
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <Link
                to="/cart"
                onClick={closeDrawer}
                className="py-2.5 px-3 rounded-lg border border-[#D8CFC2] bg-[#F7F4EE] text-[#1A1512] text-xs font-semibold text-center hover:bg-[#EAE3D8] transition-colors"
              >
                Open Cart Space
              </Link>
              <Link
                to="/checkout"
                onClick={closeDrawer}
                className="py-2.5 px-3 rounded-lg bg-[#B45309] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[#9A4507] transition-colors"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
