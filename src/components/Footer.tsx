import React from 'react';
import { useApp } from '../lib/store';
import { OFFICIAL_LOGO_URL } from '../lib/seedData';
import { buildMailtoUrl, buildTelUrl, buildWhatsAppUrl } from '../lib/utils';
import { SafeImage } from './Common';
import type { PageRoute } from '../types';

export function Footer() {
  const { navigate, settings, isAdmin } = useApp();
  const year = new Date().getFullYear();

  const link = (label: string, target: PageRoute) => (
    <button
      type="button"
      onClick={() => navigate(target)}
      className="text-sm text-[#B4A994] hover:text-[#DFC378] transition-colors text-left cursor-pointer"
    >
      {label}
    </button>
  );

  return (
    <footer className="bg-[#080705] border-t border-[#2A251C] text-[#F5EFE2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <SafeImage
                src={settings.logoUrl || OFFICIAL_LOGO_URL}
                alt={settings.brandName}
                fallbackEmoji="💎"
                className="h-12 w-12 object-contain"
              />
              <div>
                <p className="font-display text-lg tracking-[0.14em] text-[#DFC378]">
                  {settings.brandName}
                </p>
                <p className="text-xs text-[#B4A994]">{settings.city}</p>
              </div>
            </div>
            <p className="text-sm text-[#B4A994] leading-relaxed">
              Handcrafted traditional, bridal, and contemporary gold ornaments created with skilled craftsmanship and honest service.
            </p>
          </div>

          {/* Explore */}
          <div className="space-y-3">
            <p className="text-xs tracking-[0.18em] uppercase text-[#C9A44C]">Explore</p>
            <div className="flex flex-col gap-2.5">
              {link('Collections', 'collections')}
              {link('Our Services', 'services')}
              {link('Gallery', 'gallery')}
              {link('About Us', 'about')}
              {link('Customer Reviews', 'reviews')}
            </div>
          </div>

          {/* Support */}
          <div className="space-y-3">
            <p className="text-xs tracking-[0.18em] uppercase text-[#C9A44C]">Customer Care</p>
            <div className="flex flex-col gap-2.5">
              {link('Track Order Status', 'track-order')}
              {link('Frequently Asked Questions', 'faq')}
              {link('Book Consultation', 'contact')}
              {isAdmin && link('Owner Admin Panel', 'admin')}
            </div>
          </div>

          {/* Contact */}
          <div className="space-y-3">
            <p className="text-xs tracking-[0.18em] uppercase text-[#C9A44C]">Direct Contact</p>
            <div className="flex flex-col gap-2.5 text-sm text-[#B4A994]">
              <a
                href={buildTelUrl(settings.phone)}
                className="hover:text-[#DFC378] transition-colors tabular-nums"
              >
                📞 +91 {settings.phone}
              </a>
              <a
                href={buildWhatsAppUrl(
                  settings.whatsapp,
                  `Hello ${settings.brandName}, I would like to enquire about gold jewellery designs.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#DFC378] transition-colors"
              >
                💬 WhatsApp Enquiry
              </a>
              {settings.email && (
                <a
                  href={buildMailtoUrl(
                    settings.email,
                    `Enquiry for ${settings.brandName}`,
                    'Hello ELVORA JEWELS,\n\nI would like to know more about your gold jewellery collections.'
                  )}
                  className="hover:text-[#DFC378] transition-colors break-all"
                >
                  ✉️ {settings.email}
                </a>
              )}
              <p className="text-xs leading-relaxed pt-1">
                📍 {settings.streetAddress ? `${settings.streetAddress}, ` : ''}
                {settings.city}
              </p>
            </div>

            {(settings.instagramUrl || settings.facebookUrl || settings.youtubeUrl) && (
              <div className="flex items-center gap-3 pt-2">
                {settings.instagramUrl && (
                  <a
                    href={settings.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-[#DFC378] hover:underline"
                  >
                    Instagram
                  </a>
                )}
                {settings.facebookUrl && (
                  <a
                    href={settings.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-[#DFC378] hover:underline"
                  >
                    Facebook
                  </a>
                )}
                {settings.youtubeUrl && (
                  <a
                    href={settings.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-[#DFC378] hover:underline"
                  >
                    YouTube
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#2A251C] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#9E9585]">
          <p>© {year} {settings.brandName}. All rights reserved. Established 2026.</p>
          <p>
            Designed &amp; developed by <span className="text-[#C9A44C]">WEBNEST</span> — Building Digital Experiences.
          </p>
        </div>
      </div>
    </footer>
  );
}
