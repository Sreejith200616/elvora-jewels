import React, { useState } from 'react';
import { deleteDoc, doc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import {
  buildMailtoUrl,
  buildWhatsAppUrl,
  formatTimestamp,
  sanitizeRefCode,
} from '../../lib/utils';
import { ConfirmModal, StarRatingDisplay } from '../Common';
import {
  APPOINTMENT_STATUSES,
  ENQUIRY_STATUSES,
  FIELD_LIMITS,
  ORDER_STAGES,
  type AppointmentItem,
  type AppointmentStatus,
  type EnquiryItem,
  type EnquiryStatus,
  type OrderStage,
  type OrderTrack,
  type ReviewItem,
  type ReviewStatus,
  type SiteSettings,
} from '../../types';

export function AdminEnquiriesTab({
  enquiries,
  settings,
  onChanged,
  pushToast,
}: {
  enquiries: EnquiryItem[];
  settings: SiteSettings;
  onChanged: () => Promise<void>;
  pushToast: (tone: 'success' | 'error' | 'info', text: string) => void;
}) {
  const [delTarget, setDelTarget] = useState<EnquiryItem | null>(null);
  const [busy, setBusy] = useState(false);

  const changeStatus = async (item: EnquiryItem, status: EnquiryStatus) => {
    try {
      await updateDoc(doc(db, 'enquiries', item.id), {
        status,
        updatedAt: serverTimestamp(),
      });
      pushToast('success', 'Enquiry status updated.');
      await onChanged();
    } catch (error) {
      pushToast('error', 'Failed to update status.');
      try { handleFirestoreError(error, OperationType.UPDATE, `enquiries/${item.id}`); } catch { /* logged */ }
    }
  };

  const handleDelete = async () => {
    if (!delTarget) return;
    setBusy(true);
    try {
      await deleteDoc(doc(db, 'enquiries', delTarget.id));
      pushToast('success', 'Enquiry deleted.');
      setDelTarget(null);
      await onChanged();
    } catch (error) {
      pushToast('error', 'Could not delete enquiry.');
      try { handleFirestoreError(error, OperationType.DELETE, `enquiries/${delTarget.id}`); } catch { /* logged */ }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <h2 className="font-display text-2xl text-[#F5EFE2]">Customer Enquiries</h2>
      {enquiries.length === 0 ? (
        <div className="bg-[#151310] border border-[#2A251C] p-10 text-center text-sm text-[#B4A994]">
          No customer enquiries received yet.
        </div>
      ) : (
        <div className="space-y-3">
          {enquiries.map((e) => (
            <div key={e.id} className="bg-[#151310] border border-[#2A251C] p-5 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-base text-[#F5EFE2] font-medium">
                    {e.customerName}{' '}
                    <span className="text-xs text-[#C9A44C] font-normal">· {e.productName || 'General Enquiry'}</span>
                  </p>
                  <p className="text-xs text-[#B4A994] mt-0.5 tabular-nums">
                    📞 {e.phone} {e.email ? `· ✉️ ${e.email}` : ''} {e.selectedVariant ? `· Option: ${e.selectedVariant}` : ''} · {formatTimestamp(e.createdAt)}
                  </p>
                </div>
                <select
                  value={e.status}
                  onChange={(ev) => changeStatus(e, ev.target.value as EnquiryStatus)}
                  className="bg-[#0B0A08] border border-[#2A251C] px-2.5 py-1.5 text-xs text-[#DFC378]"
                >
                  {ENQUIRY_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <p className="text-sm text-[#D7CEBC] leading-relaxed">{e.message}</p>
              <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#2A251C] text-xs">
                <a
                  href={buildWhatsAppUrl(
                    e.phone,
                    `Hello ${e.customerName}, thank you for contacting ${settings.brandName} regarding ${e.productName || 'our gold jewellery'}.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#DFC378] hover:underline"
                >
                  💬 Reply on WhatsApp
                </a>
                {e.email && (
                  <a
                    href={buildMailtoUrl(e.email, `Re: ${e.productName || settings.brandName}`, `Hello ${e.customerName},\n\n`)}
                    className="text-[#B4A994] hover:text-[#F5EFE2]"
                  >
                    ✉️ Reply by Email
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setDelTarget(e)}
                  className="ml-auto text-[#E58A8A] hover:underline cursor-pointer"
                >
                  🗑️ Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      <ConfirmModal
        open={Boolean(delTarget)}
        title="Delete Enquiry"
        message={`Delete enquiry from "${delTarget?.customerName}"?`}
        busy={busy}
        onCancel={() => setDelTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}

export function AdminAppointmentsTab({
  appointments,
  settings,
  onChanged,
  pushToast,
}: {
  appointments: AppointmentItem[];
  settings: SiteSettings;
  onChanged: () => Promise<void>;
  pushToast: (tone: 'success' | 'error' | 'info', text: string) => void;
}) {
  const [delTarget, setDelTarget] = useState<AppointmentItem | null>(null);
  const [busy, setBusy] = useState(false);

  const changeStatus = async (item: AppointmentItem, status: AppointmentStatus) => {
    try {
      await updateDoc(doc(db, 'appointments', item.id), {
        status,
        updatedAt: serverTimestamp(),
      });
      pushToast('success', 'Appointment status updated.');
      await onChanged();
    } catch (error) {
      pushToast('error', 'Failed to update appointment.');
      try { handleFirestoreError(error, OperationType.UPDATE, `appointments/${item.id}`); } catch { /* logged */ }
    }
  };

  const handleDelete = async () => {
    if (!delTarget) return;
    setBusy(true);
    try {
      await deleteDoc(doc(db, 'appointments', delTarget.id));
      pushToast('success', 'Appointment deleted.');
      setDelTarget(null);
      await onChanged();
    } catch (error) {
      pushToast('error', 'Could not delete appointment.');
      try { handleFirestoreError(error, OperationType.DELETE, `appointments/${delTarget.id}`); } catch { /* logged */ }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <h2 className="font-display text-2xl text-[#F5EFE2]">Appointments</h2>
      {appointments.length === 0 ? (
        <div className="bg-[#151310] border border-[#2A251C] p-10 text-center text-sm text-[#B4A994]">
          No consultation bookings yet.
        </div>
      ) : (
        <div className="space-y-3">
          {appointments.map((a) => (
            <div key={a.id} className="bg-[#151310] border border-[#2A251C] p-5 space-y-2.5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-base text-[#F5EFE2] font-medium">
                    {a.customerName} <span className="text-xs text-[#C9A44C] font-normal">· {a.interest}</span>
                  </p>
                  <p className="text-xs text-[#B4A994] mt-0.5 tabular-nums">
                    📅 {a.preferredDate} · {a.timeSlot} · 📞 {a.phone}
                  </p>
                </div>
                <select
                  value={a.status}
                  onChange={(ev) => changeStatus(a, ev.target.value as AppointmentStatus)}
                  className="bg-[#0B0A08] border border-[#2A251C] px-2.5 py-1.5 text-xs text-[#DFC378]"
                >
                  {APPOINTMENT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              {a.notes && <p className="text-sm text-[#D7CEBC]">{a.notes}</p>}
              <div className="flex items-center gap-4 pt-2 border-t border-[#2A251C] text-xs">
                <a
                  href={buildWhatsAppUrl(
                    a.phone,
                    `Hello ${a.customerName}, your appointment with ${settings.brandName} on ${a.preferredDate} (${a.timeSlot}) is confirmed.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#DFC378] hover:underline"
                >
                  💬 Confirm via WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => setDelTarget(a)}
                  className="ml-auto text-[#E58A8A] hover:underline cursor-pointer"
                >
                  🗑️ Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      <ConfirmModal
        open={Boolean(delTarget)}
        title="Delete Appointment"
        message={`Delete booking from "${delTarget?.customerName}"?`}
        busy={busy}
        onCancel={() => setDelTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}

export function AdminOrdersTab({
  orders,
  settings,
  onChanged,
  pushToast,
}: {
  orders: OrderTrack[];
  settings: SiteSettings;
  onChanged: () => Promise<void>;
  pushToast: (tone: 'success' | 'error' | 'info', text: string) => void;
}) {
  const [editing, setEditing] = useState<OrderTrack | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    refCode: `ELV-${new Date().getFullYear()}-001`,
    customerLabel: '',
    itemSummary: '',
    stage: 'Received' as OrderStage,
    expectedDate: '',
    publicNote: '',
  });
  const [busy, setBusy] = useState(false);
  const [delTarget, setDelTarget] = useState<OrderTrack | null>(null);

  const nextUniqueRefCode = () => {
    const year = new Date().getFullYear();
    const prefix = `ELV-${year}-`;
    let maxNum = 0;
    for (const o of orders) {
      if (o.refCode.startsWith(prefix)) {
        const num = parseInt(o.refCode.slice(prefix.length), 10);
        if (Number.isFinite(num) && num > maxNum) maxNum = num;
      }
    }
    return `${prefix}${String(maxNum + 1).padStart(3, '0')}`;
  };

  const openNew = () => {
    setEditing(null);
    setForm({
      refCode: nextUniqueRefCode(),
      customerLabel: '',
      itemSummary: '',
      stage: 'Received',
      expectedDate: '',
      publicNote: '',
    });
    setShowForm(true);
  };

  const openEdit = (o: OrderTrack) => {
    setEditing(o);
    setForm({
      refCode: o.refCode,
      customerLabel: o.customerLabel,
      itemSummary: o.itemSummary,
      stage: o.stage,
      expectedDate: o.expectedDate,
      publicNote: o.publicNote,
    });
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const ref = sanitizeRefCode(form.refCode).slice(0, FIELD_LIMITS.refCode);
    const label = form.customerLabel.trim().slice(0, FIELD_LIMITS.customerLabel);
    const summary = form.itemSummary.trim().slice(0, FIELD_LIMITS.itemSummary);
    const expected = form.expectedDate.trim().slice(0, 30);
    const note = form.publicNote.trim().slice(0, FIELD_LIMITS.publicNote);

    if (ref.length < 4 || !/^[A-Z0-9-]+$/.test(ref)) {
      return pushToast('error', 'Reference code must be 4–32 uppercase letters, numbers, or hyphens.');
    }
    if (label.length < 1) {
      return pushToast('error', 'Customer first name/label is required.');
    }
    if (summary.length < 2) {
      return pushToast('error', 'Item summary must be at least 2 characters.');
    }
    if (!editing && orders.some((o) => o.id === ref || o.refCode === ref)) {
      return pushToast('error', `Order code "${ref}" already exists. Edit it instead or choose a new code.`);
    }

    setBusy(true);
    try {
      if (editing) {
        await updateDoc(doc(db, 'orderTracks', editing.id), {
          customerLabel: label,
          itemSummary: summary,
          stage: form.stage,
          expectedDate: expected,
          publicNote: note,
          updatedAt: serverTimestamp(),
        });
        pushToast('success', `Updated order ${editing.refCode}.`);
      } else {
        await setDoc(doc(db, 'orderTracks', ref), {
          refCode: ref,
          customerLabel: label,
          itemSummary: summary,
          stage: form.stage,
          expectedDate: expected,
          publicNote: note,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        pushToast('success', `Created tracker code ${ref}.`);
      }
      setShowForm(false);
      await onChanged();
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (msg.toLowerCase().includes('permission')) {
        pushToast('error', 'Permission denied saving order tracker. Confirm you are signed in with the owner Google account.');
      } else {
        pushToast('error', `Could not save order tracker: ${msg}`);
      }
      try {
        handleFirestoreError(error, editing ? OperationType.UPDATE : OperationType.CREATE, `orderTracks/${ref}`);
      } catch {
        /* logged */
      }
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!delTarget) return;
    setBusy(true);
    try {
      await deleteDoc(doc(db, 'orderTracks', delTarget.id));
      pushToast('success', 'Order tracker removed.');
      setDelTarget(null);
      await onChanged();
    } catch (error) {
      pushToast('error', 'Could not delete order.');
      try { handleFirestoreError(error, OperationType.DELETE, `orderTracks/${delTarget.id}`); } catch { /* logged */ }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl text-[#F5EFE2]">Order Status Tracking</h2>
          <p className="text-xs text-[#B4A994] mt-1">
            Share Reference Codes with customers so they can check crafting progress privately (no phone/email stored here).
          </p>
        </div>
        <button type="button" onClick={openNew} className="px-4 py-2 bg-[#C9A44C] text-[#0B0A08] text-xs font-semibold uppercase tracking-wider cursor-pointer">
          ➕ Add Order Code
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSave} className="bg-[#151310] border border-[#C9A44C]/50 p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              disabled={Boolean(editing)}
              placeholder="Ref Code (ELV-2026-001)"
              value={form.refCode}
              onChange={(e) => setForm({ ...form, refCode: e.target.value.toUpperCase() })}
              className="bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-sm text-[#F5EFE2] uppercase disabled:opacity-50"
            />
            <input
              type="text"
              required
              placeholder="Customer label (e.g. Priya S.)"
              value={form.customerLabel}
              onChange={(e) => setForm({ ...form, customerLabel: e.target.value })}
              className="bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-sm text-[#F5EFE2]"
            />
            <select
              value={form.stage}
              onChange={(e) => setForm({ ...form, stage: e.target.value as OrderStage })}
              className="bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-sm text-[#F5EFE2]"
            >
              {ORDER_STAGES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              placeholder="Ornament summary (e.g. 22K Bridal Haram)"
              value={form.itemSummary}
              onChange={(e) => setForm({ ...form, itemSummary: e.target.value })}
              className="sm:col-span-2 bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-sm text-[#F5EFE2]"
            />
            <input
              type="text"
              placeholder="Expected date (e.g. 15 Jan 2027)"
              value={form.expectedDate}
              onChange={(e) => setForm({ ...form, expectedDate: e.target.value })}
              className="bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-sm text-[#F5EFE2]"
            />
          </div>
          <input
            type="text"
            placeholder="Public progress note shown to customer..."
            value={form.publicNote}
            onChange={(e) => setForm({ ...form, publicNote: e.target.value })}
            className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-sm text-[#F5EFE2]"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-xs text-[#B4A994] border border-[#2A251C] cursor-pointer">Cancel</button>
            <button type="submit" disabled={busy} className="px-5 py-2 bg-[#C9A44C] text-[#0B0A08] text-xs font-semibold uppercase cursor-pointer">
              {busy ? 'Saving...' : 'Save Order Tracker'}
            </button>
          </div>
        </form>
      )}

      <div className="divide-y divide-[#2A251C] border border-[#2A251C] bg-[#151310]">
        {orders.length === 0 ? (
          <p className="p-8 text-sm text-[#B4A994] text-center">No active order trackers created yet.</p>
        ) : (
          orders.map((o) => (
            <div key={o.id} className="p-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm text-[#DFC378] font-medium tabular-nums">
                  {o.refCode} <span className="text-[#F5EFE2] font-normal">· {o.itemSummary}</span>
                </p>
                <p className="text-xs text-[#B4A994] mt-0.5">
                  {o.customerLabel} · Stage: <strong className="text-[#F5EFE2]">{o.stage}</strong>
                  {o.expectedDate ? ` · Target: ${o.expectedDate}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs shrink-0">
                <a
                  href={buildWhatsAppUrl(
                    settings.whatsapp,
                    `ELVORA JEWELS Order Update — Ref: ${o.refCode}\nItem: ${o.itemSummary}\nStatus: ${o.stage}\n${o.publicNote ? `Note: ${o.publicNote}` : ''}`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#B4A994] hover:text-[#DFC378]"
                >
                  💬 Share
                </a>
                <button type="button" onClick={() => openEdit(o)} className="text-[#DFC378] cursor-pointer">✏️ Edit</button>
                <button type="button" onClick={() => setDelTarget(o)} className="text-[#E58A8A] cursor-pointer">🗑️</button>
              </div>
            </div>
          ))
        )}
      </div>

      <ConfirmModal
        open={Boolean(delTarget)}
        title="Delete Order Tracker"
        message={`Remove tracking code "${delTarget?.refCode}"?`}
        busy={busy}
        onCancel={() => setDelTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}

export function AdminReviewsTab({
  reviews,
  onChanged,
  pushToast,
}: {
  reviews: ReviewItem[];
  onChanged: () => Promise<void>;
  pushToast: (tone: 'success' | 'error' | 'info', text: string) => void;
}) {
  const [delTarget, setDelTarget] = useState<ReviewItem | null>(null);
  const [busy, setBusy] = useState(false);

  const moderate = async (r: ReviewItem, status: ReviewStatus) => {
    try {
      await updateDoc(doc(db, 'reviews', r.id), {
        status,
        updatedAt: serverTimestamp(),
      });
      pushToast('success', `Review marked ${status}.`);
      await onChanged();
    } catch (error) {
      pushToast('error', 'Failed to update review.');
      try { handleFirestoreError(error, OperationType.UPDATE, `reviews/${r.id}`); } catch { /* logged */ }
    }
  };

  const handleDelete = async () => {
    if (!delTarget) return;
    setBusy(true);
    try {
      await deleteDoc(doc(db, 'reviews', delTarget.id));
      pushToast('success', 'Review deleted.');
      setDelTarget(null);
      await onChanged();
    } catch (error) {
      pushToast('error', 'Could not delete review.');
      try { handleFirestoreError(error, OperationType.DELETE, `reviews/${delTarget.id}`); } catch { /* logged */ }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <h2 className="font-display text-2xl text-[#F5EFE2]">Review Moderation</h2>
      {reviews.length === 0 ? (
        <div className="bg-[#151310] border border-[#2A251C] p-10 text-center text-sm text-[#B4A994]">
          No customer reviews submitted yet.
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div key={r.id} className="bg-[#151310] border border-[#2A251C] p-5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <StarRatingDisplay rating={r.rating} />
                  <span className="text-xs text-[#C9A44C] uppercase">{r.status}</span>
                </div>
                <span className="text-xs text-[#9E9585] tabular-nums">{formatTimestamp(r.createdAt)}</span>
              </div>
              <p className="text-sm text-[#F5EFE2]">“{r.comment}”</p>
              <p className="text-xs text-[#B4A994]">
                {r.customerName} {r.ornamentType ? `· ${r.ornamentType}` : ''}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#2A251C] text-xs">
                {r.status !== 'approved' && (
                  <button type="button" onClick={() => moderate(r, 'approved')} className="text-[#C8D8B2] hover:underline cursor-pointer">
                    ✅ Approve &amp; Publish
                  </button>
                )}
                {r.status !== 'rejected' && (
                  <button type="button" onClick={() => moderate(r, 'rejected')} className="text-[#E0A95E] hover:underline cursor-pointer">
                    🙈 Hide
                  </button>
                )}
                <button type="button" onClick={() => setDelTarget(r)} className="ml-auto text-[#E58A8A] hover:underline cursor-pointer">
                  🗑️ Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      <ConfirmModal
        open={Boolean(delTarget)}
        title="Delete Review"
        message={`Delete review from "${delTarget?.customerName}"?`}
        busy={busy}
        onCancel={() => setDelTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
