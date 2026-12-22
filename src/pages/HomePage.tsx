import React from 'react';
import { useApp } from '../lib/store';
import { buildWhatsAppUrl } from '../lib/utils';
import { ProductCard } from '../components/ProductCard';
import { SafeImage, SectionHeading } from '../components/Common';

export function HomePage() {
  const { settings, products, services, navigate } = useApp();

  const featuredProducts = products.filter((p) => p.featured).slice(0, 6);
  const displayProducts = featuredProducts.length > 0 ? featuredProducts : products.slice(0, 6);
  const topServices = services.slice(0, 3);

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsapp,
    `Hello ${settings.brandName}, I would like to enquire about your gold jewellery designs.`
  );

  return (
    <div className="animate-fade-in">
      {/* Section 1: Luxury Obsidian Hero */}
      <section className="relative bg-[#0B0A08] overflow-hidden border-b border-[#2A251C]">
        <div className="absolute inset-0">
          <SafeImage
            src={settings.heroImageUrl}
            alt="Handcrafted gold bridal necklace resting on dark obsidian stone"
            fallbackEmoji="👑"
            className="h-full w-full object-cover object-center opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B0A08] via-[#0B0A08]/85 to-[#0B0A08]/25" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0A08] via-transparent to-[#0B0A08]/40" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32 lg:py-36">
          <div className="max-w-2xl">
            <p className="text-xs tracking-[0.24em] uppercase text-[#C9A44C] mb-5">
              {settings.tagline || 'Coimbatore · Handcrafted Gold Jewellery'}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-medium text-[#F5EFE2] leading-[1.12] tracking-wide mb-6">
              {settings.heroHeadline}
            </h1>
            <p className="text-base sm:text-lg text-[#D7CEBC] leading-relaxed max-w-xl mb-10">
              {settings.heroSubheadline}
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => navigate('collections')}
                className="px-7 py-3.5 bg-[#C9A44C] text-[#0B0A08] text-xs font-semibold tracking-[0.16em] uppercase hover:bg-[#DFC378] transition-colors cursor-pointer"
              >
                Explore Collections
              </button>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3.5 border border-[#C9A44C]/60 text-[#F5EFE2] text-xs font-semibold tracking-[0.16em] uppercase hover:border-[#DFC378] hover:text-[#DFC378] transition-colors"
              >
                <span aria-hidden="true">💬</span>
                <span>WhatsApp Enquiry</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Subtle Trust Strip directly beneath hero */}
      <section className="bg-[#12100C] border-b border-[#2A251C]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-sm">
            <div>
              <p className="font-display text-[#DFC378] text-base">22K &amp; 18K Gold</p>
              <p className="text-xs text-[#B4A994] mt-1">Clear purity &amp; weight specifications</p>
            </div>
            <div>
              <p className="font-display text-[#DFC378] text-base">Bespoke Designs</p>
              <p className="text-xs text-[#B4A994] mt-1">Tailored sizes, weights &amp; finishes</p>
            </div>
            <div>
              <p className="font-display text-[#DFC378] text-base">Coimbatore Studio</p>
              <p className="text-xs text-[#B4A994] mt-1">Personal consultations &amp; local delivery</p>
            </div>
            <div>
              <p className="font-display text-[#DFC378] text-base">Order Tracking</p>
              <p className="text-xs text-[#B4A994] mt-1">Check crafting progress anytime</p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Signature Collection Grid */}
      <section className="py-20 sm:py-24 bg-[#0B0A08]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
            <SectionHeading
              kicker="Signature Selection"
              title="Curated Gold Ornaments"
              description="Explore our showcase pieces across bridal harams, chokers, bangles, jhumkas, rings, and modern mangalsutras. Select any design for specifications and direct enquiry."
            />
            <button
              type="button"
              onClick={() => navigate('collections')}
              className="text-xs tracking-[0.16em] uppercase text-[#DFC378] border-b border-[#C9A44C] pb-1 self-start sm:self-end hover:text-[#F5EFE2] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              View All Designs →
            </button>
          </div>

          {displayProducts.length === 0 ? (
            <div className="bg-[#151310] border border-[#2A251C] p-12 text-center">
              <p className="text-3xl mb-3" aria-hidden="true">💎</p>
              <p className="font-display text-xl text-[#F5EFE2] mb-2">New designs arriving soon</p>
              <p className="text-sm text-[#B4A994] mb-6">
                Message us directly on WhatsApp to preview our latest handcrafted pieces.
              </p>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#C9A44C] text-[#0B0A08] text-xs font-semibold tracking-wider uppercase"
              >
                <span>💬</span> Ask on WhatsApp
              </a>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {displayProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onSelect={(id) => navigate('product', id)}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Section 3: Warm Ivory Craftsmanship & Services Band */}
      <section className="py-20 sm:py-24 bg-[#F7F3EA] text-[#181512]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5">
              <SectionHeading
                theme="light"
                kicker="Our Craftsmanship"
                title={settings.aboutTitle}
                description={settings.aboutStory}
              />
              <div className="mt-8 flex flex-wrap gap-4">
                <button
                  type="button"
                  onClick={() => navigate('about')}
                  className="px-6 py-3 bg-[#181512] text-[#F7F3EA] text-xs font-semibold tracking-[0.16em] uppercase hover:bg-[#312B23] transition-colors cursor-pointer"
                >
                  Our Story
                </button>
                <button
                  type="button"
                  onClick={() => navigate('services')}
                  className="px-6 py-3 border border-[#181512]/30 text-[#181512] text-xs font-semibold tracking-[0.16em] uppercase hover:border-[#8C6A1D] hover:text-[#8C6A1D] transition-colors cursor-pointer"
                >
                  All Services
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 divide-y divide-[#D9D0BE] border-y border-[#D9D0BE]">
              {topServices.map((srv, idx) => (
                <div key={srv.id} className="py-6 flex gap-5 items-start">
                  <span className="text-2xl shrink-0 mt-0.5" aria-hidden="true">
                    {srv.emoji || '✨'}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs text-[#8C6A1D] tabular-nums mb-1">
                      0{idx + 1}. {srv.highlight}
                    </p>
                    <h3 className="font-display text-xl text-[#181512] mb-2">{srv.title}</h3>
                    <p className="text-sm text-[#4E463A] leading-relaxed">{srv.summary}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Consultation & Order Tracking CTA */}
      <section className="py-20 bg-[#12100C] border-t border-[#2A251C]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div>
              <p className="text-xs tracking-[0.22em] uppercase text-[#C9A44C] mb-3">
                Personal Consultation
              </p>
              <h2 className="font-display text-3xl sm:text-4xl text-[#F5EFE2] leading-tight">
                Planning a wedding set or custom ornament?
              </h2>
              <p className="mt-4 text-sm sm:text-base text-[#B4A994] leading-relaxed max-w-xl">
                Book an appointment in {settings.city} for dedicated design guidance, transparent weight estimates, and custom finishing timelines.
              </p>
            </div>
            <div className="flex flex-wrap lg:justify-end gap-4">
              <button
                type="button"
                onClick={() => navigate('contact')}
                className="px-7 py-3.5 bg-[#C9A44C] text-[#0B0A08] text-xs font-semibold tracking-[0.16em] uppercase hover:bg-[#DFC378] transition-colors cursor-pointer"
              >
                Book Appointment
              </button>
              <button
                type="button"
                onClick={() => navigate('track-order')}
                className="px-7 py-3.5 border border-[#2A251C] text-[#F5EFE2] text-xs font-semibold tracking-[0.16em] uppercase hover:border-[#C9A44C] hover:text-[#DFC378] transition-colors cursor-pointer"
              >
                📦 Track Order
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
