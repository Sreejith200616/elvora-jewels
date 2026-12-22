import React, { useState } from 'react';
import { deleteDoc, doc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { db, handleFirestoreError, isQuotaExceededError, OperationType } from '../../lib/firebase';
import { compressImageFileToDataUrl, formatWeight, makeDocId } from '../../lib/utils';
import { ConfirmModal, SafeImage, StockText } from '../Common';
import {
  FIELD_LIMITS,
  PRODUCT_CATEGORIES,
  PRODUCT_STATUSES,
  PURITY_OPTIONS,
  type GoldPurity,
  type Product,
  type ProductCategory,
  type ProductStatus,
} from '../../types';

interface Props {
  products: Product[];
  onChanged: () => Promise<void>;
  pushToast: (tone: 'success' | 'error' | 'info', text: string) => void;
}

const EMPTY_FORM = {
  name: '',
  category: 'Necklaces' as ProductCategory,
  sku: 'ELV-001',
  purity: '22K Gold' as GoldPurity,
  weightGrams: '10',
  sizesText: 'Standard',
  stockQty: '1',
  lowStockThreshold: '1',
  status: 'In Stock' as ProductStatus,
  featured: true,
  description: '',
  craftNote: '',
  imageUrl: '',
};

export function AdminProductsTab({ products, onChanged, pushToast }: Props) {
  const [editing, setEditing] = useState<Product | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  const openNew = () => {
    setEditing(null);
    setForm({
      ...EMPTY_FORM,
      sku: `ELV-${String(products.length + 1).padStart(3, '0')}`,
    });
    setCreating(true);
  };

  const openEdit = (p: Product) => {
    setCreating(false);
    setEditing(p);
    setForm({
      name: p.name,
      category: p.category,
      sku: p.sku,
      purity: p.purity,
      weightGrams: String(p.weightGrams),
      sizesText: p.sizes.join(', '),
      stockQty: String(p.stockQty),
      lowStockThreshold: String(p.lowStockThreshold),
      status: p.status,
      featured: p.featured,
      description: p.description,
      craftNote: p.craftNote,
      imageUrl: p.imageUrl,
    });
  };

  const closeForm = () => {
    setCreating(false);
    setEditing(null);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      setForm((prev) => ({ ...prev, imageUrl: dataUrl }));
      pushToast('success', 'Image compressed and ready to save.');
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Could not process image.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = form.name.trim();
    const cleanSku = form.sku.trim().toUpperCase().replace(/[^A-Z0-9\-_]/g, '');
    const weight = Number(form.weightGrams);
    const stock = Math.max(0, Math.round(Number(form.stockQty) || 0));
    const lowThreshold = Math.max(0, Math.round(Number(form.lowStockThreshold) || 0));
    const sizes = form.sizesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, FIELD_LIMITS.maxSizes)
      .map((s) => s.slice(0, FIELD_LIMITS.sizeLabel));

    if (!cleanName) return pushToast('error', 'Product name is required.');
    if (!cleanSku) return pushToast('error', 'Valid SKU is required (letters, numbers, hyphen).');
    if (!Number.isFinite(weight) || weight <= 0 || weight > 5000) {
      return pushToast('error', 'Please enter a valid gold weight in grams.');
    }

    setBusy(true);
    try {
      if (editing) {
        await updateDoc(doc(db, 'products', editing.id), {
          name: cleanName.slice(0, FIELD_LIMITS.productName),
          category: form.category,
          sku: cleanSku.slice(0, FIELD_LIMITS.sku),
          purity: form.purity,
          weightGrams: weight,
          sizes,
          stockQty: stock,
          lowStockThreshold: lowThreshold,
          status: form.status,
          featured: form.featured,
          description: form.description.trim().slice(0, FIELD_LIMITS.productDesc),
          craftNote: form.craftNote.trim().slice(0, FIELD_LIMITS.craftNote),
          imageUrl: form.imageUrl.trim().slice(0, FIELD_LIMITS.imageUrl),
          updatedAt: serverTimestamp(),
        });
        pushToast('success', 'Product updated live on the website.');
      } else {
        const id = makeDocId('elv');
        await setDoc(doc(db, 'products', id), {
          name: cleanName.slice(0, FIELD_LIMITS.productName),
          category: form.category,
          sku: cleanSku.slice(0, FIELD_LIMITS.sku),
          purity: form.purity,
          weightGrams: weight,
          sizes,
          stockQty: stock,
          lowStockThreshold: lowThreshold,
          status: form.status,
          featured: form.featured,
          description: form.description.trim().slice(0, FIELD_LIMITS.productDesc),
          craftNote: form.craftNote.trim().slice(0, FIELD_LIMITS.craftNote),
          imageUrl: form.imageUrl.trim().slice(0, FIELD_LIMITS.imageUrl),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        pushToast(
          'success',
          form.status === 'Hidden'
            ? 'Product saved as Hidden (only visible in Admin until status is changed).'
            : 'New product added and is now live on the website!'
        );
      }
      closeForm();
      await onChanged();
    } catch (error) {
      if (isQuotaExceededError(error)) {
        pushToast('error', 'Daily database write quota exceeded.');
      } else {
        const msg = error instanceof Error ? error.message : String(error);
        pushToast('error', `Could not save product: ${msg}`);
        try {
          handleFirestoreError(error, editing ? OperationType.UPDATE : OperationType.CREATE, 'products');
        } catch {
          // logged
        }
      }
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      await deleteDoc(doc(db, 'products', deleteTarget.id));
      pushToast('success', `Deleted "${deleteTarget.name}".`);
      setDeleteTarget(null);
      await onChanged();
    } catch (error) {
      pushToast('error', 'Could not delete product.');
      try {
        handleFirestoreError(error, OperationType.DELETE, `products/${deleteTarget.id}`);
      } catch {
        // logged
      }
    } finally {
      setBusy(false);
    }
  };

  const isFormOpen = creating || editing !== null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl text-[#F5EFE2]">Products &amp; Inventory</h2>
          <p className="text-xs text-[#B4A994] mt-1">
            Add, edit, hide, or remove gold jewellery items and manage available stock.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="px-5 py-2.5 bg-[#C9A44C] text-[#0B0A08] text-xs font-semibold tracking-wider uppercase hover:bg-[#DFC378] transition-colors cursor-pointer"
        >
          ➕ Add Product
        </button>
      </div>

      {isFormOpen && (
        <form
          onSubmit={handleSave}
          className="bg-[#151310] border border-[#C9A44C]/50 p-6 space-y-5 animate-fade-in"
        >
          <div className="flex items-center justify-between border-b border-[#2A251C] pb-3">
            <h3 className="font-display text-xl text-[#DFC378]">
              {editing ? `Edit: ${editing.name}` : 'Add New Jewellery Product'}
            </h3>
            <button
              type="button"
              onClick={closeForm}
              className="text-xs text-[#B4A994] hover:text-[#F5EFE2] cursor-pointer"
            >
              ✖️ Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs text-[#B4A994] mb-1">Product Name *</label>
              <input
                type="text"
                required
                maxLength={FIELD_LIMITS.productName}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-sm text-[#F5EFE2] focus:border-[#C9A44C] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-[#B4A994] mb-1">SKU Code *</label>
              <input
                type="text"
                required
                maxLength={FIELD_LIMITS.sku}
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value.toUpperCase() })}
                className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-sm text-[#F5EFE2] uppercase focus:border-[#C9A44C] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs text-[#B4A994] mb-1">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as ProductCategory })}
                className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-sm text-[#F5EFE2] focus:border-[#C9A44C] outline-none"
              >
                {PRODUCT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-[#B4A994] mb-1">Gold Purity</label>
              <select
                value={form.purity}
                onChange={(e) => setForm({ ...form, purity: e.target.value as GoldPurity })}
                className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-sm text-[#F5EFE2] focus:border-[#C9A44C] outline-none"
              >
                {PURITY_OPTIONS.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-[#B4A994] mb-1">Approx. Weight (grams) *</label>
              <input
                type="number"
                step="0.01"
                min="0.1"
                max="5000"
                required
                value={form.weightGrams}
                onChange={(e) => setForm({ ...form, weightGrams: e.target.value })}
                className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-sm text-[#F5EFE2] tabular-nums focus:border-[#C9A44C] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs text-[#B4A994] mb-1">Stock Quantity</label>
              <input
                type="number"
                min="0"
                max="10000"
                value={form.stockQty}
                onChange={(e) => setForm({ ...form, stockQty: e.target.value })}
                className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-sm text-[#F5EFE2] tabular-nums focus:border-[#C9A44C] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-[#B4A994] mb-1">Low-Stock Alert At</label>
              <input
                type="number"
                min="0"
                max="1000"
                value={form.lowStockThreshold}
                onChange={(e) => setForm({ ...form, lowStockThreshold: e.target.value })}
                className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-sm text-[#F5EFE2] tabular-nums focus:border-[#C9A44C] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-[#B4A994] mb-1">Visibility / Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as ProductStatus })}
                className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-sm text-[#F5EFE2] focus:border-[#C9A44C] outline-none"
              >
                {PRODUCT_STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#B4A994] mb-1">Sizes / Variants (comma separated)</label>
              <input
                type="text"
                value={form.sizesText}
                onChange={(e) => setForm({ ...form, sizesText: e.target.value })}
                placeholder="e.g., 2.4, 2.6, 2.8"
                className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-sm text-[#F5EFE2] focus:border-[#C9A44C] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-[#B4A994] mb-1">Craft / Finishing Note</label>
              <input
                type="text"
                maxLength={FIELD_LIMITS.craftNote}
                value={form.craftNote}
                onChange={(e) => setForm({ ...form, craftNote: e.target.value })}
                placeholder="e.g., Matte antique finish · Custom weight available"
                className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-sm text-[#F5EFE2] focus:border-[#C9A44C] outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#B4A994] mb-1">Description</label>
            <textarea
              rows={3}
              maxLength={FIELD_LIMITS.productDesc}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-sm text-[#F5EFE2] focus:border-[#C9A44C] outline-none resize-none"
            />
          </div>

          {/* Image URL or Upload */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            <div className="md:col-span-8 space-y-2">
              <label className="block text-xs text-[#B4A994]">Product Photo (URL or upload from device)</label>
              <input
                type="text"
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                placeholder="Paste image URL or upload below..."
                className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2 text-sm text-[#F5EFE2] focus:border-[#C9A44C] outline-none"
              />
              <label className="inline-flex items-center gap-2 px-4 py-2 border border-[#2A251C] text-xs text-[#DFC378] hover:border-[#C9A44C] cursor-pointer">
                <span>📤</span>
                <span>{uploading ? 'Compressing...' : 'Upload Photo from Phone / PC'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileUpload}
                  disabled={uploading}
                />
              </label>
            </div>
            <div className="md:col-span-4 aspect-[4/3] bg-[#0B0A08] border border-[#2A251C] overflow-hidden">
              <SafeImage src={form.imageUrl} alt="Preview" fallbackEmoji="📷" className="w-full h-full object-cover" />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-sm text-[#F5EFE2] cursor-pointer">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => setForm({ ...form, featured: e.target.checked })}
              className="accent-[#C9A44C]"
            />
            <span>Feature on Homepage</span>
          </label>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#2A251C]">
            <button
              type="button"
              onClick={closeForm}
              className="px-4 py-2 text-xs text-[#B4A994] border border-[#2A251C] hover:text-[#F5EFE2] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy || uploading}
              className="px-6 py-2.5 bg-[#C9A44C] text-[#0B0A08] text-xs font-semibold tracking-wider uppercase hover:bg-[#DFC378] cursor-pointer disabled:opacity-50"
            >
              {busy ? 'Saving...' : editing ? 'Save Changes' : 'Create Product'}
            </button>
          </div>
        </form>
      )}

      {/* Inventory Table */}
      <div className="bg-[#151310] border border-[#2A251C] overflow-x-auto">
        {products.length === 0 ? (
          <p className="p-8 text-sm text-[#B4A994] text-center">
            No products saved in database yet. Click “Add Product” or initialize the sample catalogue from Overview.
          </p>
        ) : (
          <table className="w-full text-left text-sm min-w-[700px]">
            <thead className="border-b border-[#2A251C] text-xs text-[#B4A994] uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4 font-medium">Design</th>
                <th className="py-3 px-4 font-medium">Category</th>
                <th className="py-3 px-4 font-medium">Specs</th>
                <th className="py-3 px-4 font-medium">Stock</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2A251C]">
              {products.map((p) => {
                const isLow = p.stockQty <= p.lowStockThreshold && p.status !== 'Made to Order';
                return (
                  <tr key={p.id} className="hover:bg-[#1C1915]">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <SafeImage src={p.imageUrl} alt={p.name} className="h-10 w-14 object-cover border border-[#2A251C] shrink-0" />
                        <div className="min-w-0">
                          <p className="text-[#F5EFE2] font-medium truncate max-w-[200px]">{p.name}</p>
                          <p className="text-xs text-[#9E9585] tabular-nums">{p.sku}{p.featured ? ' · Featured' : ''}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-[#B4A994]">{p.category}</td>
                    <td className="py-3 px-4 text-xs text-[#F5EFE2] tabular-nums">
                      {p.purity} · {formatWeight(p.weightGrams)}
                    </td>
                    <td className={`py-3 px-4 text-xs tabular-nums ${isLow ? 'text-[#E0A95E] font-semibold' : 'text-[#F5EFE2]'}`}>
                      {p.stockQty}{isLow ? ' (Low)' : ''}
                    </td>
                    <td className="py-3 px-4 text-xs">
                      <StockText status={p.status} qty={p.stockQty} />
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        className="text-xs text-[#DFC378] hover:underline cursor-pointer"
                      >
                        ✏️ Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(p)}
                        className="text-xs text-[#E58A8A] hover:underline cursor-pointer"
                      >
                        🗑️ Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Product"
        message={`Are you sure you want to permanently remove "${deleteTarget?.name}" from the website?`}
        confirmLabel="Delete Product"
        busy={busy}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
