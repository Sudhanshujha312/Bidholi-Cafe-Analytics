import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, CheckCircle2, Coffee, Receipt } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { createOrder } from '../services/api';
import { formatINR } from '../utils/format';
import { AnimatedNumber } from '../components/AnimatedNumber';
import { usePageMeta } from '../hooks/usePageMeta';
import { useReducedMotion } from '../hooks/useReducedMotion';

export const CheckoutPage: React.FC = () => {
  usePageMeta(
    'Checkout Desk — Bidholi Cafe',
    'Complete your Bidholi Cafe order and generate your live digital order ticket.',
  );

  const { items, subtotal, clearCart } = useCart();
  const reducedMotion = useReducedMotion();
  const ticketRef = useRef<HTMLDivElement>(null);

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderId: string | number;
    customerName: string;
    total: number;
    itemCount: number;
  } | null>(null);

  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleTicketMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || !ticketRef.current) return;
    const rect = ticketRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({ rx: (0.5 - py) * 5, ry: (px - 0.5) * 6 });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedName = customerName.trim();
    const trimmedPhone = phone.trim();
    const trimmedAddress = address.trim();

    if (!trimmedName || !trimmedPhone || !trimmedAddress) {
      setErrorMsg('Please fill in your name, phone number, and table or campus address.');
      return;
    }
    if (trimmedPhone.length < 7) {
      setErrorMsg('Please enter a valid phone number.');
      return;
    }
    if (items.length === 0) {
      setErrorMsg('Your cart is empty.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await createOrder({
        customerName: trimmedName,
        phone: trimmedPhone,
        address: trimmedAddress,
        items: items.map((i) => ({
          id: i.id,
          name: i.name,
          price: i.price,
          quantity: i.quantity,
        })),
        total: subtotal,
      });

      const count = items.reduce((s, i) => s + i.quantity, 0);
      setConfirmedOrder({
        orderId: result.orderId,
        customerName: trimmedName,
        total: subtotal,
        itemCount: count,
      });
      clearCart();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Unable to submit your order right now. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="min-h-screen bg-[#120E0C] text-[#F7F4EE] pt-28 pb-24 px-4 sm:px-8 flex items-center justify-center">
        <motion.div
          initial={reducedMotion ? undefined : { opacity: 0, y: 18, scale: 0.97 }}
          animate={reducedMotion ? undefined : { opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-lg bg-[#1A1512] border border-[#342A23] rounded-2xl p-8 sm:p-10 text-center space-y-6 shadow-2xl"
        >
          <div className="w-16 h-16 rounded-full bg-[#15803D]/20 border border-[#15803D]/50 text-[#4ADE80] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
          </div>

          <div>
            <p className="text-xs font-mono-tabular uppercase tracking-widest text-[#E09F5A]">
              Order Placed Successfully
            </p>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#F7F4EE]">
              Your order is being prepared.
            </h1>
            <p className="mt-2 text-sm text-[#C8BCAE]">
              Thank you, {confirmedOrder.customerName}. Your ticket has entered the live kitchen queue and analytics ledger.
            </p>
          </div>

          <div className="bg-[#120E0C] border border-[#2F251F] rounded-xl p-5 text-left space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#A89A8B]">Order ID</span>
              <span className="font-mono-tabular text-base font-semibold text-[#E09F5A]">
                #{confirmedOrder.orderId}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#A89A8B]">Items Ordered</span>
              <span className="font-mono-tabular">{confirmedOrder.itemCount}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#A89A8B]">Queue Status</span>
              <span className="text-[#E09F5A] font-medium">Pending Preparation</span>
            </div>
            <div className="pt-3 border-t border-[#2F251F] flex items-center justify-between text-base font-semibold">
              <span>Total Amount</span>
              <span className="font-mono-tabular text-[#F7F4EE]">
                {formatINR(confirmedOrder.total)}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link
              to="/admin"
              className="flex-1 py-3 px-4 rounded-lg bg-[#D48C46] text-[#120E0C] text-sm font-semibold hover:bg-[#E09F5A] transition-colors"
            >
              View in Café Control Room
            </Link>
            <Link
              to="/dashboard"
              className="flex-1 py-3 px-4 rounded-lg border border-white/20 text-[#F7F4EE] text-sm font-medium hover:bg-white/10 transition-colors"
            >
              Explore Dashboard
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F4EE] text-[#1A1512] pt-24 pb-24 px-4 sm:px-8">
      <div className="max-w-[1160px] mx-auto space-y-10">
        <header className="pb-8 border-b border-[#E4DDD2] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[#9A5018]">
              Room 04 · Order Desk
            </p>
            <h1 className="mt-2 font-display text-3xl sm:text-5xl font-semibold text-[#1A1512]">
              Checkout &amp; Ticket Dispatch
            </h1>
          </div>
          <Link
            to="/cart"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5E544C] hover:text-[#1A1512]"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Order Counter</span>
          </Link>
        </header>

        {items.length === 0 ? (
          <div className="bg-white border border-[#E4DDD2] rounded-2xl p-12 text-center max-w-lg mx-auto">
            <Coffee className="w-10 h-10 text-[#9A5018] mx-auto mb-3" aria-hidden="true" />
            <h2 className="font-display text-2xl font-semibold">No items in your order yet</h2>
            <p className="mt-2 text-sm text-[#5E544C]">
              Select your favorite beverages or snacks from the Bidholi Cafe Menu first.
            </p>
            <Link
              to="/menu"
              className="mt-5 inline-block px-6 py-3 rounded-lg bg-[#1A1512] text-[#F7F4EE] text-sm font-semibold"
            >
              Browse Menu
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Customer Details Panel */}
            <form
              onSubmit={handleSubmit}
              className="lg:col-span-7 bg-white border border-[#E4DDD2] rounded-2xl p-6 sm:p-8 space-y-6"
            >
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#1A1512]">
                  Guest Information
                </h2>
                <p className="text-sm text-[#5E544C] mt-1">
                  Enter your details so our baristas know where to serve or deliver your order.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label htmlFor="chk-name" className="block text-sm font-medium text-[#1A1512] mb-1.5">
                    Customer Name
                  </label>
                  <input
                    id="chk-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Ananya Verma"
                    className="w-full px-4 py-3 rounded-lg bg-[#F7F4EE] border border-[#D8CFC2] text-sm focus:border-[#B45309] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="chk-phone" className="block text-sm font-medium text-[#1A1512] mb-1.5">
                    Phone Number
                  </label>
                  <input
                    id="chk-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 9876543210"
                    className="w-full px-4 py-3 rounded-lg bg-[#F7F4EE] border border-[#D8CFC2] text-sm font-mono-tabular focus:border-[#B45309] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="chk-address" className="block text-sm font-medium text-[#1A1512] mb-1.5">
                    Table / Campus Address
                  </label>
                  <textarea
                    id="chk-address"
                    required
                    rows={3}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="e.g. Table 6, Bidholi Campus Cafe"
                    className="w-full px-4 py-3 rounded-lg bg-[#F7F4EE] border border-[#D8CFC2] text-sm focus:border-[#B45309] focus:bg-white focus:outline-none resize-none"
                  />
                </div>
              </div>

              {errorMsg && (
                <div role="alert" className="p-3.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]">
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 px-6 rounded-xl bg-[#B45309] text-white text-sm font-semibold hover:bg-[#9A4507] disabled:opacity-60 transition-colors"
              >
                {submitting ? 'Dispatching Order Ticket...' : `Place Order · ${formatINR(subtotal)}`}
              </button>
            </form>

            {/* 3D Café Digital Receipt Ticket */}
            <div className="lg:col-span-5">
              <div
                ref={ticketRef}
                data-cursor="spatial"
                onPointerMove={handleTicketMove}
                onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
                style={{
                  transform: reducedMotion
                    ? undefined
                    : `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                  transition: 'transform 160ms ease-out',
                }}
                className="bg-[#1A1512] text-[#F7F4EE] border border-[#342A23] rounded-2xl p-7 shadow-2xl space-y-5"
              >
                <div className="flex items-center justify-between pb-4 border-b border-dashed border-[#3B3028]">
                  <div>
                    <p className="font-display text-xl font-semibold">BIDHOLI CAFE</p>
                    <p className="text-xs font-mono-tabular text-[#C8BCAE]">
                      DIGITAL ORDER TICKET
                    </p>
                  </div>
                  <Receipt className="w-6 h-6 text-[#E09F5A]" aria-hidden="true" />
                </div>

                <ul className="space-y-3 text-sm">
                  {items.map((item) => (
                    <li key={item.id} className="flex items-center justify-between gap-3">
                      <span className="text-[#E6DDD2]">
                        {item.name}{' '}
                        <span className="font-mono-tabular text-xs text-[#A89A8B]">
                          × {item.quantity}
                        </span>
                      </span>
                      <span className="font-mono-tabular font-medium">
                        {formatINR(item.price * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="pt-4 border-t border-dashed border-[#3B3028] space-y-2">
                  <div className="flex justify-between text-xs text-[#A89A8B]">
                    <span>Guest</span>
                    <span className="text-[#F7F4EE]">{customerName.trim() || 'Awaiting name'}</span>
                  </div>
                  <div className="flex justify-between text-lg font-semibold pt-2">
                    <span>Total Payable</span>
                    <span className="font-mono-tabular text-[#E09F5A]">
                      <AnimatedNumber value={subtotal} formatter={(v) => formatINR(Math.round(v))} />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
