import React, { useEffect, useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { compressImageFileToDataUrl } from '../../lib/utils';
import { SafeImage } from '../Common';
import { FIELD_LIMITS, type SiteSettings } from '../../types';

export function AdminSettingsTab({
  settings,
  onChanged,
  pushToast,
}: {
  settings: SiteSettings;
  onChanged: () => Promise<void>;
  pushToast: (tone: 'success' | 'error' | 'info', text: string) => void;
}) {
  const [form, setForm] = useState<SiteSettings>(settings);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState<'logo' | 'hero' | null>(null);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleUpload = async (target: 'logo' | 'hero', e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(target);
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      setForm((prev) => ({
        ...prev,
        [target === 'logo' ? 'logoUrl' : 'heroImageUrl']: dataUrl,
      }));
      pushToast('success', `${target === 'logo' ? 'Logo' : 'Hero banner'} compressed and ready.`);
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(null);
      e.target.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.brandName.trim() || !form.heroHeadline.trim() || !form.phone.trim() || !form.whatsapp.trim()) {
      return pushToast('error', 'Brand name, hero headline, phone, and WhatsApp are required.');
    }
    setBusy(true);
    try {
      await setDoc(doc(db, 'siteSettings', 'main'), {
        brandName: form.brandName.trim().slice(0, FIELD_LIMITS.brandName),
        tagline: form.tagline.trim().slice(0, FIELD_LIMITS.tagline),
        heroHeadline: form.heroHeadline.trim().slice(0, FIELD_LIMITS.heroHeadline),
        heroSubheadline: form.heroSubheadline.trim().slice(0, FIELD_LIMITS.heroSubheadline),
        heroImageUrl: form.heroImageUrl.trim().slice(0, FIELD_LIMITS.imageUrl),
        logoUrl: form.logoUrl.trim().slice(0, FIELD_LIMITS.imageUrl),
        announcementEnabled: Boolean(form.announcementEnabled),
        announcementText: form.announcementText.trim().slice(0, FIELD_LIMITS.announcementText),
        aboutTitle: form.aboutTitle.trim().slice(0, FIELD_LIMITS.aboutTitle),
        aboutStory: form.aboutStory.trim().slice(0, FIELD_LIMITS.aboutStory),
        craftPromise: form.craftPromise.trim().slice(0, FIELD_LIMITS.craftPromise),
        phone: form.phone.trim().slice(0, FIELD_LIMITS.phone),
        whatsapp: form.whatsapp.trim().slice(0, FIELD_LIMITS.whatsapp),
        email: form.email.trim().slice(0, FIELD_LIMITS.email),
        city: form.city.trim().slice(0, FIELD_LIMITS.city),
        streetAddress: form.streetAddress.trim().slice(0, FIELD_LIMITS.streetAddress),
        mapsEmbedUrl: form.mapsEmbedUrl.trim().slice(0, FIELD_LIMITS.mapsEmbedUrl),
        businessHours: form.businessHours.trim().slice(0, FIELD_LIMITS.businessHours),
        instagramUrl: form.instagramUrl.trim().slice(0, FIELD_LIMITS.socialUrl),
        facebookUrl: form.facebookUrl.trim().slice(0, FIELD_LIMITS.socialUrl),
        youtubeUrl: form.youtubeUrl.trim().slice(0, FIELD_LIMITS.socialUrl),
        seoTitle: form.seoTitle.trim().slice(0, FIELD_LIMITS.seoTitle),
        seoDescription: form.seoDescription.trim().slice(0, FIELD_LIMITS.seoDescription),
        seededInitialCatalog: Boolean(form.seededInitialCatalog),
        updatedAt: serverTimestamp(),
      });
      pushToast('success', 'Website settings saved live!');
      await onChanged();
    } catch (error) {
      pushToast('error', 'Failed to save settings.');
      try { handleFirestoreError(error, OperationType.WRITE, 'siteSettings/main'); } catch { /* logged */ }
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl text-[#F5EFE2]">Site, Contact, Maps &amp; SEO</h2>
          <p className="text-xs text-[#B4A994] mt-1">All changes appear immediately across the public website.</p>
        </div>
        <button type="submit" disabled={busy || Boolean(uploading)} className="px-6 py-2.5 bg-[#C9A44C] text-[#0B0A08] text-xs font-semibold uppercase tracking-wider cursor-pointer disabled:opacity-50">
          {busy ? 'Saving...' : '💾 Save All Settings'}
        </button>
      </div>

      {/* Branding & Hero */}
      <div className="bg-[#151310] border border-[#2A251C] p-6 space-y-4">
        <h3 className="font-display text-lg text-[#DFC378]">Brand &amp; Homepage Hero</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-[#B4A994] mb-1">Brand Name *</label>
            <input type="text" required value={form.brandName} onChange={(e) => setForm({ ...form, brandName: e.target.value })} className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-sm text-[#F5EFE2]" />
          </div>
          <div>
            <label className="block text-xs text-[#B4A994] mb-1">Tagline</label>
            <input type="text" value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-sm text-[#F5EFE2]" />
          </div>
        </div>
        <div>
          <label className="block text-xs text-[#B4A994] mb-1">Hero Headline *</label>
          <input type="text" required value={form.heroHeadline} onChange={(e) => setForm({ ...form, heroHeadline: e.target.value })} className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-sm text-[#F5EFE2]" />
        </div>
        <div>
          <label className="block text-xs text-[#B4A994] mb-1">Hero Subheadline</label>
          <textarea rows={2} value={form.heroSubheadline} onChange={(e) => setForm({ ...form, heroSubheadline: e.target.value })} className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-sm text-[#F5EFE2] resize-none" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          <div className="space-y-2">
            <label className="block text-xs text-[#B4A994]">Logo URL / Upload</label>
            <div className="flex items-center gap-3">
              <SafeImage src={form.logoUrl} alt="Logo preview" className="h-12 w-12 object-contain border border-[#2A251C] bg-[#0B0A08] p-1 shrink-0" />
              <label className="px-3 py-2 border border-[#2A251C] text-xs text-[#DFC378] cursor-pointer">
                📤 {uploading === 'logo' ? 'Compressing...' : 'Upload Logo'}
                <input type="file" accept="image/*" className="hidden" onChange={(e) => handleUpload('logo', e)} />
              </label>
            </div>
            <input type="text" value={form.logoUrl} onChange={(e) => setForm({ ...form, logoUrl: e.target.value })} className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-xs text-[#F5EFE2]" />
          </div>
          <div className="space-y-2">
            <label className="block text-xs text-[#B4A994]">Hero Banner URL / Upload</label>
            <div className="flex items-center gap-3">
              <SafeImage src={form.heroImageUrl} alt="Hero preview" className="h-12 w-20 object-cover border border-[#2A251C] shrink-0" />
              <label className="px-3 py-2 border border-[#2A251C] text-xs text-[#DFC378] cursor-pointer">
                📤 {uploading === 'hero' ? 'Compressing...' : 'Upload Banner'}
                <input type="file" accept="image/*" className="hidden" onChange={(e) => handleUpload('hero', e)} />
              </label>
            </div>
            <input type="text" value={form.heroImageUrl} onChange={(e) => setForm({ ...form, heroImageUrl: e.target.value })} className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-xs text-[#F5EFE2]" />
          </div>
        </div>
        <div className="pt-2 border-t border-[#2A251C] space-y-2">
          <label className="inline-flex items-center gap-2 text-sm text-[#F5EFE2] cursor-pointer">
            <input type="checkbox" checked={form.announcementEnabled} onChange={(e) => setForm({ ...form, announcementEnabled: e.target.checked })} className="accent-[#C9A44C]" />
            <span>Show slim announcement bar at top of website</span>
          </label>
          <input type="text" maxLength={FIELD_LIMITS.announcementText} value={form.announcementText} onChange={(e) => setForm({ ...form, announcementText: e.target.value })} className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-sm text-[#F5EFE2]" />
        </div>
      </div>

      {/* Contact & Conditional Google Maps */}
      <div className="bg-[#151310] border border-[#2A251C] p-6 space-y-4">
        <h3 className="font-display text-lg text-[#DFC378]">Contact, Address &amp; Google Maps</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs text-[#B4A994] mb-1">Phone Number *</label>
            <input type="text" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-sm text-[#F5EFE2]" />
          </div>
          <div>
            <label className="block text-xs text-[#B4A994] mb-1">WhatsApp Number *</label>
            <input type="text" required value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-sm text-[#F5EFE2]" />
          </div>
          <div>
            <label className="block text-xs text-[#B4A994] mb-1">Email Address</label>
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-sm text-[#F5EFE2]" />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-[#B4A994] mb-1">City / Region</label>
            <input type="text" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-sm text-[#F5EFE2]" />
          </div>
          <div>
            <label className="block text-xs text-[#B4A994] mb-1">Business Hours</label>
            <input type="text" value={form.businessHours} onChange={(e) => setForm({ ...form, businessHours: e.target.value })} className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-sm text-[#F5EFE2]" />
          </div>
        </div>
        <div>
          <label className="block text-xs text-[#B4A994] mb-1">Full Street Address (leave empty to keep Google Map hidden)</label>
          <input type="text" value={form.streetAddress} onChange={(e) => setForm({ ...form, streetAddress: e.target.value })} placeholder="Add complete shop street address when ready..." className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-sm text-[#F5EFE2]" />
        </div>
        <div>
          <label className="block text-xs text-[#B4A994] mb-1">Google Maps Embed URL or iframe src (optional)</label>
          <input type="text" value={form.mapsEmbedUrl} onChange={(e) => setForm({ ...form, mapsEmbedUrl: e.target.value })} placeholder="https://www.google.com/maps/embed?..." className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-sm text-[#F5EFE2]" />
        </div>
      </div>

      {/* About & Social & SEO */}
      <div className="bg-[#151310] border border-[#2A251C] p-6 space-y-4">
        <h3 className="font-display text-lg text-[#DFC378]">About Story, Social Links &amp; SEO</h3>
        <div>
          <label className="block text-xs text-[#B4A994] mb-1">About Heading</label>
          <input type="text" value={form.aboutTitle} onChange={(e) => setForm({ ...form, aboutTitle: e.target.value })} className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-sm text-[#F5EFE2]" />
        </div>
        <div>
          <label className="block text-xs text-[#B4A994] mb-1">About Story</label>
          <textarea rows={3} value={form.aboutStory} onChange={(e) => setForm({ ...form, aboutStory: e.target.value })} className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-sm text-[#F5EFE2] resize-none" />
        </div>
        <div>
          <label className="block text-xs text-[#B4A994] mb-1">Craft Promise</label>
          <textarea rows={2} value={form.craftPromise} onChange={(e) => setForm({ ...form, craftPromise: e.target.value })} className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-sm text-[#F5EFE2] resize-none" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input type="url" placeholder="Instagram URL" value={form.instagramUrl} onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })} className="bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-xs text-[#F5EFE2]" />
          <input type="url" placeholder="Facebook URL" value={form.facebookUrl} onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })} className="bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-xs text-[#F5EFE2]" />
          <input type="url" placeholder="YouTube URL" value={form.youtubeUrl} onChange={(e) => setForm({ ...form, youtubeUrl: e.target.value })} className="bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-xs text-[#F5EFE2]" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[#2A251C]">
          <div>
            <label className="block text-xs text-[#B4A994] mb-1">SEO Page Title</label>
            <input type="text" maxLength={FIELD_LIMITS.seoTitle} value={form.seoTitle} onChange={(e) => setForm({ ...form, seoTitle: e.target.value })} className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-xs text-[#F5EFE2]" />
          </div>
          <div>
            <label className="block text-xs text-[#B4A994] mb-1">SEO Meta Description</label>
            <input type="text" maxLength={FIELD_LIMITS.seoDescription} value={form.seoDescription} onChange={(e) => setForm({ ...form, seoDescription: e.target.value })} className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-xs text-[#F5EFE2]" />
          </div>
        </div>
      </div>
    </form>
  );
}

export function AdminGuideTab() {
  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="font-display text-2xl text-[#F5EFE2]">Owner User Guide &amp; Handover Checklist</h2>
        <p className="text-xs text-[#B4A994] mt-1">
          Simple reference for independently managing ELVORA JEWELS — prepared by WEBNEST.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-[#151310] border border-[#2A251C] p-5 space-y-2">
          <h3 className="font-display text-lg text-[#DFC378]">1. Updating Jewellery &amp; Stock</h3>
          <p className="text-xs text-[#D7CEBC] leading-relaxed">
            Open the Products tab to add new pieces, update gold weight or stock counts, mark items as “Made to Order” or “Hidden”, and upload compressed photos directly from your phone or computer. Changes go live immediately.
          </p>
        </div>
        <div className="bg-[#151310] border border-[#2A251C] p-5 space-y-2">
          <h3 className="font-display text-lg text-[#DFC378]">2. Enabling the Google Map</h3>
          <p className="text-xs text-[#D7CEBC] leading-relaxed">
            The Contact page intentionally hides the map until your exact showroom address is finalized. Enter your full street address (or paste a Google Maps Embed iframe URL) inside Site &amp; Contact Settings and click Save.
          </p>
        </div>
        <div className="bg-[#151310] border border-[#2A251C] p-5 space-y-2">
          <h3 className="font-display text-lg text-[#DFC378]">3. Managing Enquiries &amp; Orders</h3>
          <p className="text-xs text-[#D7CEBC] leading-relaxed">
            Every form enquiry and appointment booking appears under Enquiries and Appointments with one-tap WhatsApp and email reply buttons. Create an Order Reference Code (e.g., ELV-2026-001) in Order Tracker and share it with customers so they can check live progress.
          </p>
        </div>
        <div className="bg-[#151310] border border-[#2A251C] p-5 space-y-2">
          <h3 className="font-display text-lg text-[#DFC378]">4. Reviews Policy</h3>
          <p className="text-xs text-[#D7CEBC] leading-relaxed">
            Customer reviews never go live automatically. Approve genuine feedback in the Reviews tab before it appears on the public page.
          </p>
        </div>
      </div>

      <div className="bg-[#151310] border border-[#C9A44C]/40 p-6 space-y-3">
        <h3 className="font-display text-lg text-[#DFC378]">External Setup Recommendations for Launch</h3>
        <ul className="space-y-2 text-xs text-[#D7CEBC] list-disc list-inside leading-relaxed">
          <li><strong>Custom Domain (.com):</strong> Register your domain (e.g. <em>elvorajewels.com</em>) under owner control, connect DNS records to your hosting platform, and enable HTTPS/SSL.</li>
          <li><strong>Automated Email Alerts:</strong> Enquiries are stored securely here with one-tap mailto/WhatsApp replies. To receive automatic inbox emails on every submission later, connect EmailJS, Resend, or a Firebase Cloud Function.</li>
          <li><strong>Online Payments (Optional Future):</strong> When ready to accept direct online deposits or checkout, complete Razorpay KYC under the business owner’s name and configure server-side order verification.</li>
          <li><strong>Security Rules Review:</strong> Review <code>firestore.rules</code> periodically in the Firebase Console before adding extra staff accounts.</li>
        </ul>
      </div>
    </div>
  );
}
