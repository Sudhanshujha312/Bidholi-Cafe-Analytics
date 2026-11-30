import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useReducedMotion } from '../hooks/useReducedMotion';

const NAV_ITEMS = [
  { to: '/', label: 'Home' },
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/menu', label: 'Menu' },
  { to: '/about', label: 'About' },
  { to: '/admin', label: 'Admin' },
];

export const Navbar: React.FC = () => {
  const { totalItems, openDrawer, cartButtonRef, cartPulseCount } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [pulsing, setPulsing] = useState(false);
  const location = useLocation();
  const reducedMotion = useReducedMotion();

  const isDarkRoom =
    (location.pathname === '/' && !scrolled) ||
    (location.pathname === '/admin' && !scrolled);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (cartPulseCount === 0 || reducedMotion) return;
    setPulsing(true);
    const t = window.setTimeout(() => setPulsing(false), 260);
    return () => window.clearTimeout(t);
  }, [cartPulseCount, reducedMotion]);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-300 ${
        isDarkRoom
          ? 'bg-[#120E0C]/80 text-[#F7F4EE] border-b border-white/10'
          : 'bg-[#F7F4EE]/95 text-[#1A1512] border-b border-[#E4DDD2]'
      }`}
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <Link
          to="/"
          className="font-display text-lg sm:text-xl font-semibold tracking-tight whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B45309] rounded"
        >
          BIDHOLI CAFE
        </Link>

        {/* Zone 2: 5 Clean Single-Line Navigation Links with animated depth underline */}
        <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.to === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.to);

            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={`relative text-sm font-medium whitespace-nowrap shrink-0 py-1.5 transition-colors ${
                  isActive
                    ? isDarkRoom
                      ? 'text-white'
                      : 'text-[#1A1512]'
                    : isDarkRoom
                      ? 'text-[#D6C9BA] hover:text-white'
                      : 'text-[#5E544C] hover:text-[#1A1512]'
                }`}
              >
                <span>{item.label}</span>
                {isActive && (
                  <motion.span
                    layoutId={reducedMotion ? undefined : 'nav-active-bar'}
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className={`absolute inset-x-0 -bottom-[1px] h-[2px] rounded-full ${
                      isDarkRoom ? 'bg-[#E09F5A]' : 'bg-[#B45309]'
                    }`}
                  />
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Zone 3: Primary Action (Cart) & Mobile Menu Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            ref={cartButtonRef}
            type="button"
            onClick={openDrawer}
            aria-label={`Open cart (${totalItems} items)`}
            style={{
              transform: pulsing ? 'scale(1.08)' : 'scale(1)',
              transition: 'transform 200ms cubic-bezier(0.16, 1, 0.3, 1), background-color 180ms ease',
            }}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 ${
              isDarkRoom
                ? 'bg-[#D48C46] text-[#120E0C] hover:bg-[#E09F5A]'
                : 'bg-[#1A1512] text-[#F7F4EE] hover:bg-[#312822]'
            }`}
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span>Cart</span>
            <span className="font-mono-tabular">({totalItems})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden p-2 rounded-lg hover:bg-black/10 transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileOpen && (
        <nav
          aria-label="Mobile Navigation"
          className={`md:hidden border-t px-4 py-3 flex flex-col gap-1 ${
            isDarkRoom
              ? 'bg-[#16110E] border-white/10 text-[#F7F4EE]'
              : 'bg-[#F7F4EE] border-[#E4DDD2] text-[#1A1512]'
          }`}
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? isDarkRoom
                      ? 'bg-[#261E19] text-[#E09F5A]'
                      : 'bg-[#EAE3D8] text-[#9A5018]'
                    : 'hover:bg-black/5'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
};
