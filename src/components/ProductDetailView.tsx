import React, { useMemo, useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { useApp } from '../lib/store';
import { db, handleFirestoreError, isQuotaExceededError, OperationType } from '../lib/firebase';
import { buildMailtoUrl, buildWhatsAppUrl, formatWeight, makeDocId } from '../lib/utils';
import { SafeImage, StockText } from './Common';
import { FIELD_LIMITS } from '../types';

export function ProductDetailView() {
  const { selectedProductId, products, settings, navigate, pushToast } = useApp();

  const product = useMemo(
    () => products.find((p) => p.id === selectedProductId) || null,
    [products, selectedProductId]
  );

  const [selectedSize, setSelectedSize] = useState<string>('');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  if (!product) {
    return (
      <div className="py-24 px-4 text-center bg-[#0B0A08] min-h-[65vh]">
        <p className="text-4xl mb-4" aria-hidden="true">💍</p>
        <h1 className="font-display text-2xl text-[#F5EFE2] mb-3">Design not found</h1>
        <p className="text-sm text-[#B4A994] mb-6">
          This ornament may have been updated or removed from the catalogue.
        </p>
        <button
          type="button"
          onClick={() => navigate('collections')}
          className="px-6 py-2.5 bg-[#C9A44C] text-[#0B0A08] text-xs font-semibold tracking-wider uppercase cursor-pointer"
        >
          Back to Collections
        </button>
      </div>
    );
  }

  const activeSize = selectedSize || product.sizes[0] || 'Standard';

  const whatsappText = [
    `Hello ${settings.brandName},`,
    `I would like to enquire about:`,
    `• Design: ${product.name}`,
    `• SKU: ${product.sku}`,
    `• Purity: ${product.purity}`,
    `• Approx. Weight: ${formatWeight(product.weightGrams)}`,
    `• Preferred Size/Option: ${activeSize}`,
    `Please share today's estimated price and availability.`,
  ].join('\n');

  const whatsappUrl = buildWhatsAppUrl(settings.whatsapp, whatsappText);

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = customerName.trim();
    const cleanPhone = phone.trim();
    const cleanEmail = email.trim();
    const cleanMessage =
      message.trim() ||
      `Enquiry for ${product.name} (${product.sku}, ${product.purity}, ${activeSize}). Please share current pricing.`;

    if (cleanName.length < 2) {
      pushToast('error', 'Please enter your name.');
      return;
    }
    if (cleanPhone.replace(/\D/g, '').length < 7) {
      pushToast('error', 'Please enter a valid phone or WhatsApp number.');
      return;
    }

    setSubmitting(true);
    try {
      const id = makeDocId('enq');
      await setDoc(doc(db, 'enquiries', id), {
        customerName: cleanName.slice(0, FIELD_LIMITS.customerName),
        phone: cleanPhone.slice(0, FIELD_LIMITS.phone),
        email: cleanEmail.slice(0, FIELD_LIMITS.email),
        productId: product.id.slice(0, 80),
        productName: product.name.slice(0, FIELD_LIMITS.productName),
        selectedVariant: activeSize.slice(0, 60),
        message: cleanMessage.slice(0, FIELD_LIMITS.enquiryMessage),
        status: 'New',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setSubmittedSuccess(true);
      setCustomerName('');
      setPhone('');
      setEmail('');
      setMessage('');
      pushToast('success', 'Your enquiry has been sent to ELVORA JEWELS.');
    } catch (error) {
      if (isQuotaExceededError(error)) {
        pushToast('error', 'Daily submission quota reached. Please enquire on WhatsApp.');
      } else {
        pushToast('error', 'Could not send enquiry right now. Please try WhatsApp instead.');
        try {
          handleFirestoreError(error, OperationType.CREATE, 'enquiries');
        } catch {
          // logged
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="py-10 sm:py-16 bg-[#0B0A08] min-h-[75vh] animate-fade-in">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => navigate('collections')}
          className="text-xs tracking-[0.16em] uppercase text-[#B4A994] hover:text-[#DFC378] transition-colors mb-8 cursor-pointer"
        >
          ← Back to Collections
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left sticky macro gallery */}
          <div className="lg:col-span-6 lg:sticky lg:top-24">
            <div className="aspect-[4/3] w-full bg-[#151310] border border-[#2A251C] overflow-hidden">
              <SafeImage
                src={product.imageUrl}
                alt={product.name}
                fallbackLabel={product.name}
                fallbackEmoji="💍"
                className="h-full w-full object-cover"
              />
            </div>
            {product.craftNote && (
              <p className="mt-3 text-xs text-[#9E9585]">{product.craftNote}</p>
            )}
          </div>

          {/* Right specification & enquiry module */}
          <div className="lg:col-span-6 space-y-8">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#B4A994] mb-3">
                <span className="tracking-[0.16em] uppercase text-[#C9A44C]">
                  {product.category}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">SKU: {product.sku}</span>
                <span aria-hidden="true">·</span>
                <StockText status={product.status} qty={product.stockQty} />
              </div>

              <h1 className="font-display text-3xl sm:text-4xl text-[#F5EFE2] leading-tight mb-4">
                {product.name}
              </h1>

              <p className="text-sm sm:text-base text-[#D7CEBC] leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* Specification ledger */}
            <div className="border-y border-[#2A251C] divide-y divide-[#2A251C] text-sm">
              <div className="py-3 flex items-center justify-between gap-4">
                <span className="text-[#B4A994]">Gold Purity</span>
                <span className="text-[#F5EFE2] font-medium">{product.purity}</span>
              </div>
              <div className="py-3 flex items-center justify-between gap-4">
                <span className="text-[#B4A994]">Approximate Weight</span>
                <span className="text-[#DFC378] font-medium tabular-nums">
                  {formatWeight(product.weightGrams)}
                </span>
              </div>
              <div className="py-3 flex items-center justify-between gap-4">
                <span className="text-[#B4A994]">Availability</span>
                <span className="tabular-nums">
                  <StockText status={product.status} qty={product.stockQty} />
                  {product.stockQty > 0 && product.status !== 'Made to Order' && (
                    <span className="text-[#9E9585] text-xs ml-2">({product.stockQty} available)</span>
                  )}
                </span>
              </div>
              <div className="py-3 flex items-center justify-between gap-4">
                <span className="text-[#B4A994]">Pricing</span>
                <span className="text-[#F5EFE2]">Daily gold rate quotation on enquiry</span>
              </div>
            </div>

            {/* Size / Model Variant selector */}
            {product.sizes.length > 0 && (
              <div>
                <p className="text-xs tracking-[0.16em] uppercase text-[#B4A994] mb-3">
                  Select Size / Option
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => {
                    const active = activeSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`px-4 py-2 text-xs border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#C9A44C] text-[#0B0A08] border-[#C9A44C] font-semibold'
                            : 'bg-[#151310] text-[#F5EFE2] border-[#2A251C] hover:border-[#C9A44C]/60'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Instant WhatsApp CTA */}
            <div className="flex flex-wrap gap-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-w-[200px] inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#C9A44C] text-[#0B0A08] text-xs font-semibold tracking-[0.16em] uppercase hover:bg-[#DFC378] transition-colors"
              >
                <span aria-hidden="true">💬</span>
                <span>Enquire on WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={() => navigate('contact')}
                className="px-6 py-3.5 border border-[#2A251C] text-[#F5EFE2] text-xs font-semibold tracking-[0.16em] uppercase hover:border-[#C9A44C] hover:text-[#DFC378] transition-colors cursor-pointer"
              >
                📅 Book Viewing
              </button>
            </div>

            {/* Inline Product Enquiry Form */}
            <div className="bg-[#151310] border border-[#2A251C] p-6">
              <h2 className="font-display text-xl text-[#F5EFE2] mb-1">Request a Quotation</h2>
              <p className="text-xs text-[#B4A994] mb-5">
                Ask about current gold pricing, customization, weight adjustments, or delivery in Coimbatore.
              </p>

              {submittedSuccess ? (
                <div className="bg-[#171A13] border border-[#6F8F54] p-4 text-sm text-[#F5EFE2] space-y-3">
                  <p>✅ Thank you! Your enquiry for <strong>{product.name}</strong> has been saved.</p>
                  <p className="text-xs text-[#B4A994]">
                    We will reach out shortly. For immediate assistance, tap below:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-2 bg-[#C9A44C] text-[#0B0A08] text-xs font-semibold"
                    >
                      💬 Follow up on WhatsApp
                    </a>
                    {settings.email && (
                      <a
                        href={buildMailtoUrl(
                          settings.email,
                          `Product Enquiry: ${product.name} (${product.sku})`,
                          whatsappText
                        )}
                        className="px-3.5 py-2 border border-[#2A251C] text-xs text-[#F5EFE2]"
                      >
                        ✉️ Send Email Copy
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => setSubmittedSuccess(false)}
                      className="px-3.5 py-2 text-xs text-[#DFC378] underline cursor-pointer"
                    >
                      Send another enquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleEnquirySubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-[#B4A994] mb-1.5" htmlFor="p-enq-name">
                        Your Name *
                      </label>
                      <input
                        id="p-enq-name"
                        type="text"
                        required
                        maxLength={FIELD_LIMITS.customerName}
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2.5 text-sm text-[#F5EFE2] focus:border-[#C9A44C] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#B4A994] mb-1.5" htmlFor="p-enq-phone">
                        Phone / WhatsApp *
                      </label>
                      <input
                        id="p-enq-phone"
                        type="tel"
                        required
                        maxLength={FIELD_LIMITS.phone}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2.5 text-sm text-[#F5EFE2] focus:border-[#C9A44C] outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-[#B4A994] mb-1.5" htmlFor="p-enq-email">
                      Email (optional)
                    </label>
                    <input
                      id="p-enq-email"
                      type="email"
                      maxLength={FIELD_LIMITS.email}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2.5 text-sm text-[#F5EFE2] focus:border-[#C9A44C] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[#B4A994] mb-1.5" htmlFor="p-enq-msg">
                      Message / Customization Notes
                    </label>
                    <textarea
                      id="p-enq-msg"
                      rows={3}
                      maxLength={FIELD_LIMITS.enquiryMessage}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder={`Interested in ${product.name} (${activeSize}). Please share current pricing & timeline.`}
                      className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2.5 text-sm text-[#F5EFE2] placeholder-[#7B7364] focus:border-[#C9A44C] outline-none resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3 border border-[#C9A44C] text-[#DFC378] text-xs font-semibold tracking-[0.16em] uppercase hover:bg-[#C9A44C] hover:text-[#0B0A08] transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {submitting ? 'Submitting Enquiry...' : 'Submit Product Enquiry'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
