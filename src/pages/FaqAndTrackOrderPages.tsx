import React, { useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { useApp } from '../lib/store';
import { db } from '../lib/firebase';
import { buildWhatsAppUrl, formatTimestamp, sanitizeRefCode } from '../lib/utils';
import { SectionHeading } from '../components/Common';
import { ORDER_STAGES, type OrderTrack } from '../types';

export function FaqPage() {
  const { faqs, navigate } = useApp();
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id ?? null);

  return (
    <div className="py-14 sm:py-20 bg-[#F7F3EA] text-[#181512] min-h-[70vh] animate-fade-in">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          theme="light"
          kicker="Help & Guidance"
          title="Frequently Asked Questions"
          description="Answers to common questions about gold pricing enquiries, custom designs, appointments, delivery in Coimbatore, and order tracking."
        />

        <div className="mt-12 divide-y divide-[#D9D0BE] border-y border-[#D9D0BE]">
          {faqs.map((faq) => {
            const expanded = openId === faq.id;
            return (
              <div key={faq.id} className="py-5">
                <button
                  type="button"
                  onClick={() => setOpenId(expanded ? null : faq.id)}
                  className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
                  aria-expanded={expanded}
                >
                  <span className="font-display text-lg text-[#181512]">{faq.question}</span>
                  <span className="text-sm text-[#8C6A1D] shrink-0" aria-hidden="true">
                    {expanded ? '➖' : '➕'}
                  </span>
                </button>
                {expanded && (
                  <p className="mt-3 text-sm sm:text-base text-[#4E463A] leading-relaxed pr-8">
                    {faq.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-12 text-center">
          <p className="text-sm text-[#4E463A] mb-4">Still have a question for our team?</p>
          <button
            type="button"
            onClick={() => navigate('contact')}
            className="px-7 py-3 bg-[#181512] text-[#F7F3EA] text-xs font-semibold tracking-[0.16em] uppercase hover:bg-[#312B23] transition-colors cursor-pointer"
          >
            Contact ELVORA JEWELS
          </button>
        </div>
      </div>
    </div>
  );
}

const STAGE_EMOJIS: Record<string, string> = {
  Received: '📝',
  Designing: '✏️',
  Crafting: '🔨',
  'Quality Check': '🔍',
  Ready: '🎁',
  Delivered: '✅',
};

export function TrackOrderPage() {
  const { settings } = useApp();
  const [inputCode, setInputCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<OrderTrack | null>(null);
  const [searchedCode, setSearchedCode] = useState('');

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = sanitizeRefCode(inputCode);
    setError('');
    setResult(null);

    if (cleaned.length < 4) {
      setError('Please enter a valid Order Reference Code (e.g., ELV-2026-001).');
      return;
    }

    setBusy(true);
    setSearchedCode(cleaned);
    try {
      const snap = await getDoc(doc(db, 'orderTracks', cleaned));
      if (!snap.exists()) {
        setError(`No order found with reference code "${cleaned}". Please check your confirmation message or contact us on WhatsApp.`);
      } else {
        setResult({ id: snap.id, ...(snap.data() as Omit<OrderTrack, 'id'>) });
      }
    } catch {
      setError('Unable to look up that order code right now. Please try again or reach us on WhatsApp.');
    } finally {
      setBusy(false);
    }
  };

  const activeStageIndex = result ? ORDER_STAGES.indexOf(result.stage) : -1;

  return (
    <div className="py-14 sm:py-20 bg-[#0B0A08] min-h-[70vh] animate-fade-in">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          kicker="Order Progress"
          title="Track Your Custom Order"
          description="Enter the Order Reference Code shared by ELVORA JEWELS to view crafting and readiness updates. No customer account required."
        />

        <form
          onSubmit={handleLookup}
          className="mt-10 bg-[#151310] border border-[#2A251C] p-5 sm:p-6 flex flex-col sm:flex-row gap-3"
        >
          <label htmlFor="order-ref-input" className="sr-only">
            Order Reference Code
          </label>
          <input
            id="order-ref-input"
            type="text"
            value={inputCode}
            onChange={(e) => setInputCode(e.target.value.toUpperCase())}
            placeholder="Enter code (e.g., ELV-2026-001)"
            maxLength={32}
            className="flex-1 bg-[#0B0A08] border border-[#2A251C] px-4 py-3 text-sm text-[#F5EFE2] placeholder-[#7B7364] tracking-wider uppercase focus:border-[#C9A44C] outline-none tabular-nums"
          />
          <button
            type="submit"
            disabled={busy}
            className="px-7 py-3 bg-[#C9A44C] text-[#0B0A08] text-xs font-semibold tracking-[0.16em] uppercase hover:bg-[#DFC378] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            {busy ? 'Checking...' : 'Check Status'}
          </button>
        </form>

        {error && (
          <div className="mt-6 bg-[#221414] border border-[#B24A4A] p-5 text-sm text-[#F5EFE2] space-y-3">
            <p>⚠️ {error}</p>
            <a
              href={buildWhatsAppUrl(
                settings.whatsapp,
                `Hello ${settings.brandName}, could you please share the status of my order reference: ${searchedCode || inputCode}?`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-xs text-[#DFC378] underline"
            >
              <span>💬</span> Ask us on WhatsApp about {searchedCode || 'your order'}
            </a>
          </div>
        )}

        {result && (
          <div className="mt-8 bg-[#151310] border border-[#C9A44C]/50 p-6 sm:p-8 space-y-8 animate-fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#2A251C] pb-6">
              <div>
                <p className="text-xs tracking-[0.18em] uppercase text-[#C9A44C] tabular-nums">
                  Reference: {result.refCode}
                </p>
                <h2 className="font-display text-2xl text-[#F5EFE2] mt-1">{result.itemSummary}</h2>
                <p className="text-xs text-[#B4A994] mt-1">
                  For {result.customerLabel}
                  {result.expectedDate && (
                    <>
                      {' '}
                      <span aria-hidden="true">·</span> Target date: {result.expectedDate}
                    </>
                  )}
                </p>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-xs text-[#B4A994]">Current Stage</p>
                <p className="font-display text-xl text-[#DFC378] mt-0.5">
                  {STAGE_EMOJIS[result.stage] || '✨'} {result.stage}
                </p>
              </div>
            </div>

            {/* Progress Steps */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {ORDER_STAGES.map((stage, idx) => {
                const done = idx < activeStageIndex;
                const current = idx === activeStageIndex;
                return (
                  <div
                    key={stage}
                    className={`p-3 border text-center ${
                      current
                        ? 'bg-[#1F1A11] border-[#C9A44C] text-[#DFC378]'
                        : done
                          ? 'bg-[#171A13] border-[#6F8F54]/60 text-[#C8D8B2]'
                          : 'bg-[#0E0C0A] border-[#2A251C] text-[#7B7364]'
                    }`}
                  >
                    <p className="text-lg mb-1" aria-hidden="true">
                      {STAGE_EMOJIS[stage]}
                    </p>
                    <p className="text-xs font-medium">{stage}</p>
                  </div>
                );
              })}
            </div>

            {result.publicNote && (
              <div className="bg-[#0B0A08] border border-[#2A251C] p-4">
                <p className="text-xs text-[#C9A44C] mb-1">Latest Update Note</p>
                <p className="text-sm text-[#F5EFE2] leading-relaxed">{result.publicNote}</p>
              </div>
            )}

            <p className="text-xs text-[#9E9585] tabular-nums">
              Last updated: {formatTimestamp(result.updatedAt)}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
