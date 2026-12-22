import React, { useState } from 'react';
import { deleteDoc, doc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { compressImageFileToDataUrl, makeDocId } from '../../lib/utils';
import { ConfirmModal, SafeImage } from '../Common';
import {
  FIELD_LIMITS,
  GALLERY_CATEGORIES,
  type FaqItem,
  type GalleryCategory,
  type GalleryItem,
  type ServiceItem,
} from '../../types';

interface ServicesProps {
  services: ServiceItem[];
  onChanged: () => Promise<void>;
  pushToast: (tone: 'success' | 'error' | 'info', text: string) => void;
}

export function AdminServicesTab({ services, onChanged, pushToast }: ServicesProps) {
  const [editing, setEditing] = useState<ServiceItem | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', emoji: '✨', highlight: '', summary: '', sortOrder: '1' });
  const [busy, setBusy] = useState(false);
  const [delTarget, setDelTarget] = useState<ServiceItem | null>(null);

  const openNew = () => {
    setEditing(null);
    setForm({ title: '', emoji: '✨', highlight: '', summary: '', sortOrder: String(services.length + 1) });
    setShowForm(true);
  };

  const openEdit = (s: ServiceItem) => {
    setEditing(s);
    setForm({
      title: s.title,
      emoji: s.emoji,
      highlight: s.highlight,
      summary: s.summary,
      sortOrder: String(s.sortOrder),
    });
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.summary.trim()) return;
    setBusy(true);
    try {
      const payload = {
        title: form.title.trim().slice(0, FIELD_LIMITS.serviceTitle),
        emoji: (form.emoji.trim() || '✨').slice(0, 16),
        highlight: form.highlight.trim().slice(0, FIELD_LIMITS.serviceHighlight),
        summary: form.summary.trim().slice(0, FIELD_LIMITS.serviceSummary),
        sortOrder: Number(form.sortOrder) || 0,
        updatedAt: serverTimestamp(),
      };
      if (editing) {
        await updateDoc(doc(db, 'services', editing.id), payload);
        pushToast('success', 'Service updated.');
      } else {
        await setDoc(doc(db, 'services', makeDocId('srv')), {
          ...payload,
          createdAt: serverTimestamp(),
        });
        pushToast('success', 'Service added.');
      }
      setShowForm(false);
      await onChanged();
    } catch (error) {
      pushToast('error', 'Failed to save service.');
      try { handleFirestoreError(error, OperationType.WRITE, 'services'); } catch { /* logged */ }
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!delTarget) return;
    setBusy(true);
    try {
      await deleteDoc(doc(db, 'services', delTarget.id));
      pushToast('success', 'Service removed.');
      setDelTarget(null);
      await onChanged();
    } catch (error) {
      pushToast('error', 'Could not delete service.');
      try { handleFirestoreError(error, OperationType.DELETE, `services/${delTarget.id}`); } catch { /* logged */ }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-2xl text-[#F5EFE2]">Services Manager</h2>
        <button type="button" onClick={openNew} className="px-4 py-2 bg-[#C9A44C] text-[#0B0A08] text-xs font-semibold uppercase tracking-wider cursor-pointer">
          ➕ Add Service
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSave} className="bg-[#151310] border border-[#C9A44C]/50 p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <input
              type="text"
              required
              placeholder="Service Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="sm:col-span-7 bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-sm text-[#F5EFE2]"
            />
            <input
              type="text"
              placeholder="Emoji (✨)"
              value={form.emoji}
              onChange={(e) => setForm({ ...form, emoji: e.target.value })}
              className="sm:col-span-2 bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-sm text-[#F5EFE2]"
            />
            <input
              type="number"
              placeholder="Order"
              value={form.sortOrder}
              onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
              className="sm:col-span-3 bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-sm text-[#F5EFE2]"
            />
          </div>
          <input
            type="text"
            placeholder="Highlight line (optional)"
            value={form.highlight}
            onChange={(e) => setForm({ ...form, highlight: e.target.value })}
            className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-sm text-[#F5EFE2]"
          />
          <textarea
            rows={3}
            required
            placeholder="Short description..."
            value={form.summary}
            onChange={(e) => setForm({ ...form, summary: e.target.value })}
            className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-sm text-[#F5EFE2] resize-none"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-xs text-[#B4A994] border border-[#2A251C] cursor-pointer">Cancel</button>
            <button type="submit" disabled={busy} className="px-5 py-2 bg-[#C9A44C] text-[#0B0A08] text-xs font-semibold uppercase cursor-pointer">
              {busy ? 'Saving...' : 'Save Service'}
            </button>
          </div>
        </form>
      )}

      <div className="divide-y divide-[#2A251C] border border-[#2A251C] bg-[#151310]">
        {services.length === 0 ? (
          <p className="p-6 text-sm text-[#B4A994]">No services added yet.</p>
        ) : (
          services.map((s) => (
            <div key={s.id} className="p-4 flex items-start justify-between gap-4">
              <div>
                <p className="text-sm text-[#F5EFE2] font-medium">
                  {s.emoji} {s.title} <span className="text-xs text-[#9E9585] tabular-nums">· #{s.sortOrder}</span>
                </p>
                <p className="text-xs text-[#B4A994] mt-1">{s.summary}</p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <button type="button" onClick={() => openEdit(s)} className="text-xs text-[#DFC378] cursor-pointer">✏️ Edit</button>
                <button type="button" onClick={() => setDelTarget(s)} className="text-xs text-[#E58A8A] cursor-pointer">🗑️</button>
              </div>
            </div>
          ))
        )}
      </div>

      <ConfirmModal
        open={Boolean(delTarget)}
        title="Delete Service"
        message={`Delete "${delTarget?.title}"?`}
        busy={busy}
        onCancel={() => setDelTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}

interface FaqsProps {
  faqs: FaqItem[];
  onChanged: () => Promise<void>;
  pushToast: (tone: 'success' | 'error' | 'info', text: string) => void;
}

export function AdminFaqsTab({ faqs, onChanged, pushToast }: FaqsProps) {
  const [editing, setEditing] = useState<FaqItem | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ question: '', answer: '', sortOrder: '1' });
  const [busy, setBusy] = useState(false);
  const [delTarget, setDelTarget] = useState<FaqItem | null>(null);

  const openNew = () => {
    setEditing(null);
    setForm({ question: '', answer: '', sortOrder: String(faqs.length + 1) });
    setShowForm(true);
  };

  const openEdit = (f: FaqItem) => {
    setEditing(f);
    setForm({ question: f.question, answer: f.answer, sortOrder: String(f.sortOrder) });
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.question.trim() || !form.answer.trim()) return;
    setBusy(true);
    try {
      const payload = {
        question: form.question.trim().slice(0, FIELD_LIMITS.faqQuestion),
        answer: form.answer.trim().slice(0, FIELD_LIMITS.faqAnswer),
        sortOrder: Number(form.sortOrder) || 0,
        updatedAt: serverTimestamp(),
      };
      if (editing) {
        await updateDoc(doc(db, 'faqs', editing.id), payload);
        pushToast('success', 'FAQ updated.');
      } else {
        await setDoc(doc(db, 'faqs', makeDocId('faq')), {
          ...payload,
          createdAt: serverTimestamp(),
        });
        pushToast('success', 'FAQ added.');
      }
      setShowForm(false);
      await onChanged();
    } catch (error) {
      pushToast('error', 'Could not save FAQ.');
      try { handleFirestoreError(error, OperationType.WRITE, 'faqs'); } catch { /* logged */ }
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!delTarget) return;
    setBusy(true);
    try {
      await deleteDoc(doc(db, 'faqs', delTarget.id));
      pushToast('success', 'FAQ deleted.');
      setDelTarget(null);
      await onChanged();
    } catch (error) {
      pushToast('error', 'Could not delete FAQ.');
      try { handleFirestoreError(error, OperationType.DELETE, `faqs/${delTarget.id}`); } catch { /* logged */ }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6 pt-8 border-t border-[#2A251C]">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-2xl text-[#F5EFE2]">FAQ Manager</h2>
        <button type="button" onClick={openNew} className="px-4 py-2 bg-[#C9A44C] text-[#0B0A08] text-xs font-semibold uppercase tracking-wider cursor-pointer">
          ➕ Add FAQ
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSave} className="bg-[#151310] border border-[#C9A44C]/50 p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <input
              type="text"
              required
              placeholder="Question"
              value={form.question}
              onChange={(e) => setForm({ ...form, question: e.target.value })}
              className="sm:col-span-9 bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-sm text-[#F5EFE2]"
            />
            <input
              type="number"
              placeholder="Order"
              value={form.sortOrder}
              onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
              className="sm:col-span-3 bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-sm text-[#F5EFE2]"
            />
          </div>
          <textarea
            rows={3}
            required
            placeholder="Answer"
            value={form.answer}
            onChange={(e) => setForm({ ...form, answer: e.target.value })}
            className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-sm text-[#F5EFE2] resize-none"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-xs text-[#B4A994] border border-[#2A251C] cursor-pointer">Cancel</button>
            <button type="submit" disabled={busy} className="px-5 py-2 bg-[#C9A44C] text-[#0B0A08] text-xs font-semibold uppercase cursor-pointer">
              {busy ? 'Saving...' : 'Save FAQ'}
            </button>
          </div>
        </form>
      )}

      <div className="divide-y divide-[#2A251C] border border-[#2A251C] bg-[#151310]">
        {faqs.length === 0 ? (
          <p className="p-6 text-sm text-[#B4A994]">No FAQs added yet.</p>
        ) : (
          faqs.map((f) => (
            <div key={f.id} className="p-4 flex items-start justify-between gap-4">
              <div>
                <p className="text-sm text-[#F5EFE2] font-medium">{f.question}</p>
                <p className="text-xs text-[#B4A994] mt-1">{f.answer}</p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <button type="button" onClick={() => openEdit(f)} className="text-xs text-[#DFC378] cursor-pointer">✏️ Edit</button>
                <button type="button" onClick={() => setDelTarget(f)} className="text-xs text-[#E58A8A] cursor-pointer">🗑️</button>
              </div>
            </div>
          ))
        )}
      </div>

      <ConfirmModal
        open={Boolean(delTarget)}
        title="Delete FAQ"
        message={`Delete "${delTarget?.question}"?`}
        busy={busy}
        onCancel={() => setDelTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}

interface GalleryProps {
  gallery: GalleryItem[];
  onChanged: () => Promise<void>;
  pushToast: (tone: 'success' | 'error' | 'info', text: string) => void;
}

export function AdminGalleryTab({ gallery, onChanged, pushToast }: GalleryProps) {
  const [editing, setEditing] = useState<GalleryItem | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: '',
    category: 'Bridal' as GalleryCategory,
    mediaType: 'image' as 'image' | 'video',
    mediaUrl: '',
    caption: '',
    sortOrder: '1',
  });
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [delTarget, setDelTarget] = useState<GalleryItem | null>(null);

  const openNew = () => {
    setEditing(null);
    setForm({ title: '', category: 'Bridal', mediaType: 'image', mediaUrl: '', caption: '', sortOrder: String(gallery.length + 1) });
    setShowForm(true);
  };

  const openEdit = (g: GalleryItem) => {
    setEditing(g);
    setForm({
      title: g.title,
      category: g.category,
      mediaType: g.mediaType,
      mediaUrl: g.mediaUrl,
      caption: g.caption,
      sortOrder: String(g.sortOrder),
    });
    setShowForm(true);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      setForm((prev) => ({ ...prev, mediaUrl: dataUrl, mediaType: 'image' }));
      pushToast('success', 'Image compressed and ready.');
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.mediaUrl.trim()) {
      return pushToast('error', 'Title and image/video URL are required.');
    }
    setBusy(true);
    try {
      const payload = {
        title: form.title.trim().slice(0, FIELD_LIMITS.galleryTitle),
        category: form.category,
        mediaType: form.mediaType,
        mediaUrl: form.mediaUrl.trim().slice(0, FIELD_LIMITS.imageUrl),
        caption: form.caption.trim().slice(0, FIELD_LIMITS.galleryCaption),
        sortOrder: Number(form.sortOrder) || 0,
        updatedAt: serverTimestamp(),
      };
      if (editing) {
        await updateDoc(doc(db, 'gallery', editing.id), payload);
        pushToast('success', 'Gallery item updated.');
      } else {
        await setDoc(doc(db, 'gallery', makeDocId('gal')), {
          ...payload,
          createdAt: serverTimestamp(),
        });
        pushToast('success', 'Gallery item added.');
      }
      setShowForm(false);
      await onChanged();
    } catch (error) {
      pushToast('error', 'Could not save gallery item.');
      try { handleFirestoreError(error, OperationType.WRITE, 'gallery'); } catch { /* logged */ }
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!delTarget) return;
    setBusy(true);
    try {
      await deleteDoc(doc(db, 'gallery', delTarget.id));
      pushToast('success', 'Gallery item deleted.');
      setDelTarget(null);
      await onChanged();
    } catch (error) {
      pushToast('error', 'Could not delete item.');
      try { handleFirestoreError(error, OperationType.DELETE, `gallery/${delTarget.id}`); } catch { /* logged */ }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl text-[#F5EFE2]">Gallery Manager</h2>
          <p className="text-xs text-[#B4A994] mt-1">Manage showcase photography and YouTube/video links.</p>
        </div>
        <button type="button" onClick={openNew} className="px-4 py-2 bg-[#C9A44C] text-[#0B0A08] text-xs font-semibold uppercase tracking-wider cursor-pointer">
          ➕ Add Item
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSave} className="bg-[#151310] border border-[#C9A44C]/50 p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              placeholder="Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-sm text-[#F5EFE2]"
            />
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value as GalleryCategory })}
              className="bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-sm text-[#F5EFE2]"
            >
              {GALLERY_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select
              value={form.mediaType}
              onChange={(e) => setForm({ ...form, mediaType: e.target.value as 'image' | 'video' })}
              className="bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-sm text-[#F5EFE2]"
            >
              <option value="image">Photo (Image)</option>
              <option value="video">Video (YouTube or MP4 URL)</option>
            </select>
          </div>
          <div className="flex flex-wrap gap-3 items-center">
            <input
              type="text"
              required
              placeholder={form.mediaType === 'video' ? 'YouTube URL or direct video URL' : 'Image URL or upload'}
              value={form.mediaUrl}
              onChange={(e) => setForm({ ...form, mediaUrl: e.target.value })}
              className="flex-1 min-w-[220px] bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-sm text-[#F5EFE2]"
            />
            {form.mediaType === 'image' && (
              <label className="px-4 py-2 border border-[#2A251C] text-xs text-[#DFC378] cursor-pointer">
                📤 {uploading ? 'Compressing...' : 'Upload Photo'}
                <input type="file" accept="image/*" className="hidden" onChange={handleUpload} />
              </label>
            )}
          </div>
          <input
            type="text"
            placeholder="Caption (optional)"
            value={form.caption}
            onChange={(e) => setForm({ ...form, caption: e.target.value })}
            className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-sm text-[#F5EFE2]"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-xs text-[#B4A994] border border-[#2A251C] cursor-pointer">Cancel</button>
            <button type="submit" disabled={busy || uploading} className="px-5 py-2 bg-[#C9A44C] text-[#0B0A08] text-xs font-semibold uppercase cursor-pointer">
              {busy ? 'Saving...' : 'Save Item'}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {gallery.map((g) => (
          <div key={g.id} className="bg-[#151310] border border-[#2A251C] overflow-hidden">
            <div className="aspect-[4/3] bg-[#0B0A08]">
              {g.mediaType === 'video' ? (
                <div className="h-full flex items-center justify-center text-[#DFC378] text-3xl">▶️</div>
              ) : (
                <SafeImage src={g.mediaUrl} alt={g.title} className="w-full h-full object-cover" />
              )}
            </div>
            <div className="p-3 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-sm text-[#F5EFE2] truncate">{g.title}</p>
                <p className="text-xs text-[#9E9585]">{g.category}</p>
              </div>
              <div className="flex gap-2 shrink-0">
                <button type="button" onClick={() => openEdit(g)} className="text-xs text-[#DFC378] cursor-pointer">✏️</button>
                <button type="button" onClick={() => setDelTarget(g)} className="text-xs text-[#E58A8A] cursor-pointer">🗑️</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <ConfirmModal
        open={Boolean(delTarget)}
        title="Delete Gallery Item"
        message={`Remove "${delTarget?.title}" from the gallery?`}
        busy={busy}
        onCancel={() => setDelTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
