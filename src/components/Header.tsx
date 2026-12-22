import React, { useState } from 'react';
import { useApp } from '../lib/store';
import { OFFICIAL_LOGO_URL } from '../lib/seedData';
import { SafeImage } from './Common';
import type { PageRoute } from '../types';

const PRIMARY_NAV: { label: string; route: PageRoute }[] = [
  { label: 'Collections', route: 'collections' },
  { label: 'Services', route: 'services' },
  { label: 'Gallery', route: 'gallery' },
  { label: 'Track Order', route: 'track-order' },
  { label: 'Contact', route: 'contact' },
];

const MOBILE_EXTRA_NAV: { label: string; route: PageRoute; emoji: string }[] = [
  { label: 'Home', route: 'home', emoji: '🏠' },
  { label: 'Collections', route: 'collections', emoji: '💍' },
  { label: 'About Us', route: 'about', emoji: '🏛️' },
  { label: 'Services', route: 'services', emoji: '✨' },
  { label: 'Gallery', route: 'gallery', emoji: '🖼️' },
  { label: 'Reviews', route: 'reviews', emoji: '⭐' },
  { label: 'FAQ', route: 'faq', emoji: '❓' },
  { label: 'Track Order', route: 'track-order', emoji: '📦' },
  { label: 'Contact', route: 'contact', emoji: '📞' },
];

export function Header() {
  const { route, navigate, settings, isAdmin } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleNav = (target: PageRoute) => {
    setMenuOpen(false);
    navigate(target);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#0B0A08]/95 backdrop-blur-md border-b border-[#2A251C]">
      {settings.announcementEnabled && settings.announcementText.trim() && (
        <div className="bg-[#151310] border-b border-[#2A251C] px-4 py-1.5 text-center text-xs text-[#DFC378] truncate">
          {settings.announcementText}
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand lockup */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center gap-2.5 shrink-0 cursor-pointer group"
          aria-label={`${settings.brandName} Home`}
        >
          <SafeImage
            src={settings.logoUrl || OFFICIAL_LOGO_URL}
            alt={settings.brandName}
            fallbackEmoji="💎"
            className="h-9 w-9 object-contain shrink-0"
          />
          <span className="font-display text-base sm:text-lg tracking-[0.16em] text-[#DFC378] group-hover:text-[#F5EFE2] transition-colors whitespace-nowrap shrink-0">
            {settings.brandName}
          </span>
        </button>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Primary navigation">
          {PRIMARY_NAV.map((item) => {
            const active =
              route === item.route || (item.route === 'collections' && route === 'product');
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`text-sm whitespace-nowrap shrink-0 py-1 border-b transition-colors cursor-pointer ${
                  active
                    ? 'text-[#DFC378] border-[#C9A44C]'
                    : 'text-[#B4A994] border-transparent hover:text-[#F5EFE2] hover:border-[#2A251C]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary CTA + mobile menu toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNav('contact')}
            className="hidden sm:inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold tracking-wider uppercase bg-[#C9A44C] text-[#0B0A08] hover:bg-[#DFC378] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Book Visit</span>
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            className="lg:hidden inline-flex items-center justify-center h-10 w-10 border border-[#2A251C] text-base text-[#F5EFE2] hover:border-[#C9A44C] transition-colors cursor-pointer"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? '✖️' : '☰'}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {menuOpen && (
        <div className="lg:hidden bg-[#0F0D0A] border-t border-[#2A251C] px-4 py-4 animate-fade-in">
          <div className="grid grid-cols-2 gap-2">
            {MOBILE_EXTRA_NAV.map((item) => {
              const active = route === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleNav(item.route)}
                  className={`flex items-center gap-2.5 px-3 py-3 text-left text-sm border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#1C1915] border-[#C9A44C] text-[#DFC378]'
                      : 'bg-[#151310] border-[#2A251C] text-[#F5EFE2] hover:border-[#C9A44C]/50'
                  }`}
                >
                  <span aria-hidden="true">{item.emoji}</span>
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
            {isAdmin && (
              <button
                type="button"
                onClick={() => handleNav('admin')}
                className={`flex items-center gap-2.5 px-3 py-3 text-left text-sm border transition-colors cursor-pointer ${
                  route === 'admin'
                    ? 'bg-[#1C1915] border-[#C9A44C] text-[#DFC378]'
                    : 'bg-[#151310] border-[#2A251C] text-[#F5EFE2] hover:border-[#C9A44C]/50'
                }`}
              >
                <span aria-hidden="true">🔐</span>
                <span className="truncate">Admin Panel</span>
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
