import React, { useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { useApp } from '../lib/store';
import { db, handleFirestoreError, isQuotaExceededError, OperationType } from '../lib/firebase';
import {
  buildMailtoUrl,
  buildTelUrl,
  buildWhatsAppUrl,
  getSafeMapsEmbedSrc,
  makeDocId,
} from '../lib/utils';
import { SectionHeading } from '../components/Common';
import { FIELD_LIMITS, PRODUCT_CATEGORIES } from '../types';

const TIME_SLOTS = [
  '10:30 AM – 12:00 PM',
  '12:00 PM – 2:00 PM',
  '3:00 PM – 5:00 PM',
  '5:00 PM – 7:30 PM',
];

export function ContactPage() {
  const { settings, pushToast } = useApp();
  const [activeTab, setActiveTab] = useState<'appointment' | 'enquiry'>('appointment');

  // Appointment form state
  const [appName, setAppName] = useState('');
  const [appPhone, setAppPhone] = useState('');
  const [appEmail, setAppEmail] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [interest, setInterest] = useState('Bridal & Wedding Sets');
  const [notes, setNotes] = useState('');
  const [appBusy, setAppBusy] = useState(false);
  const [appSuccess, setAppSuccess] = useState(false);

  // General Enquiry form state
  const [enqName, setEnqName] = useState('');
  const [enqPhone, setEnqPhone] = useState('');
  const [enqEmail, setEnqEmail] = useState('');
  const [enqMsg, setEnqMsg] = useState('');
  const [enqBusy, setEnqBusy] = useState(false);
  const [enqSuccess, setEnqSuccess] = useState(false);

  const mapsSrc = getSafeMapsEmbedSrc(
    settings.mapsEmbedUrl,
    settings.streetAddress,
    settings.city
  );

  const handleAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (appName.trim().length < 2) {
      pushToast('error', 'Please enter your name.');
      return;
    }
    if (appPhone.replace(/\D/g, '').length < 7) {
      pushToast('error', 'Please enter a valid phone number.');
      return;
    }
    if (!preferredDate) {
      pushToast('error', 'Please select your preferred date.');
      return;
    }

    setAppBusy(true);
    try {
      const id = makeDocId('apt');
      await setDoc(doc(db, 'appointments', id), {
        customerName: appName.trim().slice(0, FIELD_LIMITS.customerName),
        phone: appPhone.trim().slice(0, FIELD_LIMITS.phone),
        email: appEmail.trim().slice(0, FIELD_LIMITS.email),
        preferredDate: preferredDate.slice(0, 20),
        timeSlot: timeSlot.slice(0, 40),
        interest: interest.slice(0, 100),
        notes: notes.trim().slice(0, FIELD_LIMITS.appointmentNotes),
        status: 'Pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setAppSuccess(true);
      setAppName('');
      setAppPhone('');
      setAppEmail('');
      setPreferredDate('');
      setNotes('');
      pushToast('success', 'Appointment request received! We will confirm shortly.');
    } catch (error) {
      if (isQuotaExceededError(error)) {
        pushToast('error', 'Daily submission quota reached. Please call or WhatsApp us.');
      } else {
        pushToast('error', 'Could not save appointment right now. Please try WhatsApp.');
        try {
          handleFirestoreError(error, OperationType.CREATE, 'appointments');
        } catch {
          // logged
        }
      }
    } finally {
      setAppBusy(false);
    }
  };

  const handleGeneralEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (enqName.trim().length < 2) {
      pushToast('error', 'Please enter your name.');
      return;
    }
    if (enqPhone.replace(/\D/g, '').length < 7) {
      pushToast('error', 'Please enter a valid phone number.');
      return;
    }
    if (enqMsg.trim().length < 5) {
      pushToast('error', 'Please enter a brief message.');
      return;
    }

    setEnqBusy(true);
    try {
      const id = makeDocId('enq');
      await setDoc(doc(db, 'enquiries', id), {
        customerName: enqName.trim().slice(0, FIELD_LIMITS.customerName),
        phone: enqPhone.trim().slice(0, FIELD_LIMITS.phone),
        email: enqEmail.trim().slice(0, FIELD_LIMITS.email),
        productId: '',
        productName: 'General Enquiry',
        selectedVariant: '',
        message: enqMsg.trim().slice(0, FIELD_LIMITS.enquiryMessage),
        status: 'New',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setEnqSuccess(true);
      setEnqName('');
      setEnqPhone('');
      setEnqEmail('');
      setEnqMsg('');
      pushToast('success', 'Enquiry submitted successfully!');
    } catch (error) {
      if (isQuotaExceededError(error)) {
        pushToast('error', 'Daily submission quota reached. Please message us on WhatsApp.');
      } else {
        pushToast('error', 'Could not send enquiry right now. Please try WhatsApp.');
        try {
          handleFirestoreError(error, OperationType.CREATE, 'enquiries');
        } catch {
          // logged
        }
      }
    } finally {
      setEnqBusy(false);
    }
  };

  return (
    <div className="py-14 sm:py-20 bg-[#0B0A08] min-h-[70vh] animate-fade-in">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          kicker="Visit & Connect"
          title="Contact & Appointment Booking"
          description="Reach out directly by phone, WhatsApp, or email — or reserve a private consultation in Coimbatore."
        />

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Contact Details */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-[#151310] border border-[#2A251C] divide-y divide-[#2A251C]">
              <a
                href={buildTelUrl(settings.phone)}
                className="flex items-start gap-4 p-5 hover:bg-[#1C1915] transition-colors"
              >
                <span className="text-xl" aria-hidden="true">📞</span>
                <div>
                  <p className="text-xs text-[#C9A44C] uppercase tracking-[0.14em]">Call Directly</p>
                  <p className="text-base text-[#F5EFE2] mt-0.5 tabular-nums">+91 {settings.phone}</p>
                </div>
              </a>

              <a
                href={buildWhatsAppUrl(
                  settings.whatsapp,
                  `Hello ${settings.brandName}, I would like to book a consultation or enquire about gold jewellery.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-4 p-5 hover:bg-[#1C1915] transition-colors"
              >
                <span className="text-xl" aria-hidden="true">💬</span>
                <div>
                  <p className="text-xs text-[#C9A44C] uppercase tracking-[0.14em]">WhatsApp Chat</p>
                  <p className="text-base text-[#F5EFE2] mt-0.5 tabular-nums">+91 {settings.whatsapp}</p>
                  <p className="text-xs text-[#B4A994] mt-0.5">Fastest way for daily gold pricing</p>
                </div>
              </a>

              {settings.email && (
                <a
                  href={buildMailtoUrl(
                    settings.email,
                    `Enquiry — ${settings.brandName}`,
                    'Hello ELVORA JEWELS,\n\n'
                  )}
                  className="flex items-start gap-4 p-5 hover:bg-[#1C1915] transition-colors"
                >
                  <span className="text-xl" aria-hidden="true">✉️</span>
                  <div className="min-w-0">
                    <p className="text-xs text-[#C9A44C] uppercase tracking-[0.14em]">Email</p>
                    <p className="text-sm text-[#F5EFE2] mt-0.5 break-all">{settings.email}</p>
                  </div>
                </a>
              )}

              <div className="flex items-start gap-4 p-5">
                <span className="text-xl" aria-hidden="true">📍</span>
                <div>
                  <p className="text-xs text-[#C9A44C] uppercase tracking-[0.14em]">Location</p>
                  <p className="text-sm text-[#F5EFE2] mt-0.5 leading-relaxed">
                    {settings.streetAddress
                      ? `${settings.streetAddress}, ${settings.city}`
                      : settings.city}
                  </p>
                  {settings.businessHours && (
                    <p className="text-xs text-[#B4A994] mt-1">{settings.businessHours}</p>
                  )}
                  {!settings.streetAddress && (
                    <p className="text-xs text-[#9E9585] mt-1.5">
                      Full street directions are shared upon appointment confirmation.
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Strictly hidden until full street address or Maps embed URL is added in Admin */}
            {mapsSrc && (
              <div className="bg-[#151310] border border-[#2A251C] overflow-hidden">
                <iframe
                  title="ELVORA JEWELS Location Map"
                  src={mapsSrc}
                  className="w-full h-64 border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            )}
          </div>

          {/* Forms */}
          <div className="lg:col-span-7 bg-[#151310] border border-[#2A251C] p-6 sm:p-8">
            <div className="flex border-b border-[#2A251C] mb-6">
              <button
                type="button"
                onClick={() => setActiveTab('appointment')}
                className={`px-5 py-3 text-xs tracking-[0.14em] uppercase border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === 'appointment'
                    ? 'text-[#DFC378] border-[#C9A44C] font-semibold'
                    : 'text-[#B4A994] border-transparent hover:text-[#F5EFE2]'
                }`}
              >
                📅 Book Appointment
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('enquiry')}
                className={`px-5 py-3 text-xs tracking-[0.14em] uppercase border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === 'enquiry'
                    ? 'text-[#DFC378] border-[#C9A44C] font-semibold'
                    : 'text-[#B4A994] border-transparent hover:text-[#F5EFE2]'
                }`}
              >
                ✉️ Send Enquiry
              </button>
            </div>

            {activeTab === 'appointment' ? (
              appSuccess ? (
                <div className="bg-[#171A13] border border-[#6F8F54] p-6 text-sm text-[#F5EFE2] space-y-3">
                  <p>✅ Your consultation appointment request has been saved.</p>
                  <p className="text-xs text-[#B4A994]">
                    Our team will confirm your date, time, and exact Coimbatore studio directions by phone or WhatsApp.
                  </p>
                  <button
                    type="button"
                    onClick={() => setAppSuccess(false)}
                    className="text-xs text-[#DFC378] underline cursor-pointer"
                  >
                    Book another visit
                  </button>
                </div>
              ) : (
                <form onSubmit={handleAppointment} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-[#B4A994] mb-1.5" htmlFor="apt-name">
                        Full Name *
                      </label>
                      <input
                        id="apt-name"
                        type="text"
                        required
                        maxLength={FIELD_LIMITS.customerName}
                        value={appName}
                        onChange={(e) => setAppName(e.target.value)}
                        className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2.5 text-sm text-[#F5EFE2] focus:border-[#C9A44C] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#B4A994] mb-1.5" htmlFor="apt-phone">
                        Phone / WhatsApp *
                      </label>
                      <input
                        id="apt-phone"
                        type="tel"
                        required
                        maxLength={FIELD_LIMITS.phone}
                        value={appPhone}
                        onChange={(e) => setAppPhone(e.target.value)}
                        className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2.5 text-sm text-[#F5EFE2] focus:border-[#C9A44C] outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-[#B4A994] mb-1.5" htmlFor="apt-date">
                        Preferred Date *
                      </label>
                      <input
                        id="apt-date"
                        type="date"
                        required
                        value={preferredDate}
                        min={new Date().toISOString().split('T')[0]}
                        onChange={(e) => setPreferredDate(e.target.value)}
                        className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2.5 text-sm text-[#F5EFE2] focus:border-[#C9A44C] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#B4A994] mb-1.5" htmlFor="apt-slot">
                        Preferred Time Slot *
                      </label>
                      <select
                        id="apt-slot"
                        value={timeSlot}
                        onChange={(e) => setTimeSlot(e.target.value)}
                        className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2.5 text-sm text-[#F5EFE2] focus:border-[#C9A44C] outline-none"
                      >
                        {TIME_SLOTS.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-[#B4A994] mb-1.5" htmlFor="apt-email">
                        Email (optional)
                      </label>
                      <input
                        id="apt-email"
                        type="email"
                        maxLength={FIELD_LIMITS.email}
                        value={appEmail}
                        onChange={(e) => setAppEmail(e.target.value)}
                        className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2.5 text-sm text-[#F5EFE2] focus:border-[#C9A44C] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#B4A994] mb-1.5" htmlFor="apt-interest">
                        Jewellery Interest
                      </label>
                      <select
                        id="apt-interest"
                        value={interest}
                        onChange={(e) => setInterest(e.target.value)}
                        className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2.5 text-sm text-[#F5EFE2] focus:border-[#C9A44C] outline-none"
                      >
                        <option value="Bridal & Wedding Sets">Bridal &amp; Wedding Sets</option>
                        <option value="Custom Design Consultation">Custom Design Consultation</option>
                        {PRODUCT_CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-[#B4A994] mb-1.5" htmlFor="apt-notes">
                      Notes (optional)
                    </label>
                    <textarea
                      id="apt-notes"
                      rows={3}
                      maxLength={FIELD_LIMITS.appointmentNotes}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Preferred weight range, occasion date, or designs you would like to view..."
                      className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2.5 text-sm text-[#F5EFE2] placeholder-[#7B7364] focus:border-[#C9A44C] outline-none resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={appBusy}
                    className="w-full py-3.5 bg-[#C9A44C] text-[#0B0A08] text-xs font-semibold tracking-[0.16em] uppercase hover:bg-[#DFC378] transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {appBusy ? 'Saving Request...' : 'Request Appointment'}
                  </button>
                </form>
              )
            ) : enqSuccess ? (
              <div className="bg-[#171A13] border border-[#6F8F54] p-6 text-sm text-[#F5EFE2] space-y-3">
                <p>✅ Thank you! Your enquiry has been received by ELVORA JEWELS.</p>
                <p className="text-xs text-[#B4A994]">
                  We will reply shortly via phone or WhatsApp.
                </p>
                <button
                  type="button"
                  onClick={() => setEnqSuccess(false)}
                  className="text-xs text-[#DFC378] underline cursor-pointer"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleGeneralEnquiry} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-[#B4A994] mb-1.5" htmlFor="enq-name">
                      Full Name *
                    </label>
                    <input
                      id="enq-name"
                      type="text"
                      required
                      maxLength={FIELD_LIMITS.customerName}
                      value={enqName}
                      onChange={(e) => setEnqName(e.target.value)}
                      className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2.5 text-sm text-[#F5EFE2] focus:border-[#C9A44C] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#B4A994] mb-1.5" htmlFor="enq-phone">
                      Phone / WhatsApp *
                    </label>
                    <input
                      id="enq-phone"
                      type="tel"
                      required
                      maxLength={FIELD_LIMITS.phone}
                      value={enqPhone}
                      onChange={(e) => setEnqPhone(e.target.value)}
                      className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2.5 text-sm text-[#F5EFE2] focus:border-[#C9A44C] outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-[#B4A994] mb-1.5" htmlFor="enq-email">
                    Email (optional)
                  </label>
                  <input
                    id="enq-email"
                    type="email"
                    maxLength={FIELD_LIMITS.email}
                    value={enqEmail}
                    onChange={(e) => setEnqEmail(e.target.value)}
                    className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2.5 text-sm text-[#F5EFE2] focus:border-[#C9A44C] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs text-[#B4A994] mb-1.5" htmlFor="enq-msg">
                    Your Message *
                  </label>
                  <textarea
                    id="enq-msg"
                    rows={4}
                    required
                    minLength={5}
                    maxLength={FIELD_LIMITS.enquiryMessage}
                    value={enqMsg}
                    onChange={(e) => setEnqMsg(e.target.value)}
                    placeholder="Ask about gold jewellery designs, customized orders, weight estimates, or delivery..."
                    className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2.5 text-sm text-[#F5EFE2] placeholder-[#7B7364] focus:border-[#C9A44C] outline-none resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={enqBusy}
                  className="w-full py-3.5 bg-[#C9A44C] text-[#0B0A08] text-xs font-semibold tracking-[0.16em] uppercase hover:bg-[#DFC378] transition-colors cursor-pointer disabled:opacity-50"
                >
                  {enqBusy ? 'Sending Enquiry...' : 'Submit Enquiry'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
