import React from 'react';
import { useApp } from '../lib/store';
import { GENERATED_IMAGES, OFFICIAL_LOGO_URL } from '../lib/seedData';
import { buildWhatsAppUrl } from '../lib/utils';
import { SafeImage, SectionHeading } from '../components/Common';

export function AboutPage() {
  const { settings, navigate } = useApp();

  return (
    <div className="bg-[#0B0A08] animate-fade-in">
      <section className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <SectionHeading
              kicker="About ELVORA JEWELS · Est. 2026"
              title={settings.aboutTitle}
              description={settings.aboutStory}
            />
            <p className="text-sm sm:text-base text-[#D7CEBC] leading-relaxed">
              {settings.craftPromise}
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <button
                type="button"
                onClick={() => navigate('collections')}
                className="px-6 py-3 bg-[#C9A44C] text-[#0B0A08] text-xs font-semibold tracking-[0.16em] uppercase hover:bg-[#DFC378] transition-colors cursor-pointer"
              >
                Explore Designs
              </button>
              <button
                type="button"
                onClick={() => navigate('contact')}
                className="px-6 py-3 border border-[#2A251C] text-[#F5EFE2] text-xs font-semibold tracking-[0.16em] uppercase hover:border-[#C9A44C] hover:text-[#DFC378] transition-colors cursor-pointer"
              >
                Book Appointment
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            <div className="aspect-[4/3] bg-[#151310] border border-[#2A251C] overflow-hidden col-span-2">
              <SafeImage
                src={GENERATED_IMAGES.bridalNecklace}
                alt="Handcrafted bridal gold choker showcase"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="aspect-[4/3] bg-[#151310] border border-[#2A251C] flex items-center justify-center p-6">
              <SafeImage
                src={settings.logoUrl || OFFICIAL_LOGO_URL}
                alt="ELVORA JEWELS emblem"
                className="max-h-28 object-contain"
              />
            </div>
            <div className="aspect-[4/3] bg-[#151310] border border-[#2A251C] overflow-hidden">
              <SafeImage
                src={GENERATED_IMAGES.bangles}
                alt="Carved gold bridal bangles"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-[#F7F3EA] text-[#181512]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="border-t border-[#D9D0BE] pt-6">
              <p className="text-2xl mb-3" aria-hidden="true">🔨</p>
              <h3 className="font-display text-xl mb-2">Skilled Goldsmith Craft</h3>
              <p className="text-sm text-[#4E463A] leading-relaxed">
                Traditional South Indian ornament making combined with balanced modern finishing for lasting wear.
              </p>
            </div>
            <div className="border-t border-[#D9D0BE] pt-6">
              <p className="text-2xl mb-3" aria-hidden="true">⚖️</p>
              <h3 className="font-display text-xl mb-2">Transparent Details</h3>
              <p className="text-sm text-[#4E463A] leading-relaxed">
                Clear communication of gold purity, approximate weight, sizes, and daily quotation before every order.
              </p>
            </div>
            <div className="border-t border-[#D9D0BE] pt-6">
              <p className="text-2xl mb-3" aria-hidden="true">🤝</p>
              <h3 className="font-display text-xl mb-2">Personal Guidance</h3>
              <p className="text-sm text-[#4E463A] leading-relaxed">
                Direct support from Manikandan and the ELVORA JEWELS team in Coimbatore for weddings and bespoke pieces.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export function ServicesPage() {
  const { services, settings, navigate } = useApp();

  return (
    <div className="py-14 sm:py-20 bg-[#0B0A08] min-h-[70vh] animate-fade-in">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          kicker="Our Services"
          title="Craftsmanship & Personalized Care"
          description="From bespoke wedding jewellery commissions to careful resizing and finishing, we support every stage of choosing and caring for gold."
        />

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((srv, idx) => (
            <div
              key={srv.id}
              className="bg-[#151310] border border-[#2A251C] p-7 flex flex-col justify-between hover:border-[#C9A44C]/50 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <span className="text-2xl" aria-hidden="true">{srv.emoji || '✨'}</span>
                  <span className="text-xs text-[#C9A44C] tabular-nums">0{idx + 1}</span>
                </div>
                <h3 className="font-display text-xl text-[#F5EFE2] mb-3">{srv.title}</h3>
                <p className="text-sm text-[#B4A994] leading-relaxed">{srv.summary}</p>
              </div>
              {srv.highlight && (
                <p className="mt-6 pt-4 border-t border-[#2A251C] text-xs text-[#DFC378]">
                  {srv.highlight}
                </p>
              )}
            </div>
          ))}
        </div>

        <div className="mt-14 bg-[#151310] border border-[#2A251C] p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h3 className="font-display text-2xl text-[#F5EFE2] mb-2">Have a custom design in mind?</h3>
            <p className="text-sm text-[#B4A994]">
              Send us a reference sketch or photo on WhatsApp to discuss weight, purity, and crafting time.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <a
              href={buildWhatsAppUrl(
                settings.whatsapp,
                `Hello ${settings.brandName}, I would like to discuss a custom gold jewellery design.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 bg-[#C9A44C] text-[#0B0A08] text-xs font-semibold tracking-[0.14em] uppercase hover:bg-[#DFC378] transition-colors"
            >
              💬 Chat on WhatsApp
            </a>
            <button
              type="button"
              onClick={() => navigate('contact')}
              className="px-6 py-3 border border-[#2A251C] text-[#F5EFE2] text-xs font-semibold tracking-[0.14em] uppercase hover:border-[#C9A44C] transition-colors cursor-pointer"
            >
              Book Visit
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
