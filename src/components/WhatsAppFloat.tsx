import React from 'react';
import { useApp } from '../lib/store';
import { buildWhatsAppUrl } from '../lib/utils';

export function WhatsAppFloat() {
  const { settings, route } = useApp();
  // Keep admin workspace uncluttered
  if (route === 'admin') return null;

  const href = buildWhatsAppUrl(
    settings.whatsapp,
    `Hello ${settings.brandName}, I would like to enquire about your gold jewellery designs and availability.`
  );

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Message ELVORA JEWELS on WhatsApp"
      className="fixed bottom-4 right-4 z-30 inline-flex items-center gap-2 px-4 py-2.5 bg-[#1B4D2E] text-[#F5EFE2] border border-[#3E8E5A] hover:bg-[#23633B] transition-colors shadow-xl text-sm font-medium whitespace-nowrap"
    >
      <span aria-hidden="true">💬</span>
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
