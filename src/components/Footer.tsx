import React from 'react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#120E0C] text-[#D6C9BA] border-t border-[#2A211C]">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          <div>
            <p className="font-display text-xl font-semibold text-[#F7F4EE]">BIDHOLI CAFE</p>
            <p className="mt-2 text-sm text-[#A89A8B] max-w-xs leading-relaxed">
              The Cafe Dashboard: Making Sense of Sales Data. Every order creates data; data becomes insight; insight creates better decisions.
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#E09F5A] mb-3">
              Navigation
            </p>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/" className="hover:text-white transition-colors">
                  Home Story
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-white transition-colors">
                  Sales Dashboard
                </Link>
              </li>
              <li>
                <Link to="/menu" className="hover:text-white transition-colors">
                  Cafe Menu
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-white transition-colors">
                  Order Admin
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  Project Concept
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#E09F5A] mb-3">
              Analytical Closed Loop
            </p>
            <p className="text-sm text-[#A89A8B] leading-relaxed">
              Customer → Order → Data → Analytics → Insight → Business Decision
            </p>
            <p className="mt-3 text-xs text-[#7F7265] font-mono-tabular">
              Bidholi Cafe Sales Intelligence Project
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};
