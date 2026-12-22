import React, { useState } from 'react';
import { isSafeMediaUrl } from '../lib/utils';
import type { ProductStatus, ToastMessage } from '../types';

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackLabel,
  fallbackEmoji = '💎',
}: {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  fallbackEmoji?: string;
}) {
  const [failed, setFailed] = useState(false);
  const valid = src && isSafeMediaUrl(src) && !failed;

  if (!valid) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#1C1811] via-[#12100C] to-[#0B0A08] text-[#C9A44C]/80 select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        <span className="text-3xl mb-2" aria-hidden="true">{fallbackEmoji}</span>
        {fallbackLabel && (
          <span className="text-xs text-[#B4A994] px-4 text-center line-clamp-1">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      loading="lazy"
    />
  );
}

export function SectionHeading({
  kicker,
  title,
  description,
  align = 'left',
  theme = 'dark',
}: {
  kicker?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  theme?: 'dark' | 'light';
}) {
  const isLight = theme === 'light';
  return (
    <div className={align === 'center' ? 'text-center max-w-2xl mx-auto' : 'max-w-2xl'}>
      {kicker && (
        <p
          className={`text-xs tracking-[0.2em] uppercase mb-3 ${
            isLight ? 'text-[#8C6A1D]' : 'text-[#C9A44C]'
          }`}
        >
          {kicker}
        </p>
      )}
      <h2
        className={`font-display text-3xl sm:text-4xl font-medium leading-tight tracking-wide ${
          isLight ? 'text-[#181512]' : 'text-[#F5EFE2]'
        }`}
      >
        {title}
      </h2>
      {description && (
        <p
          className={`mt-4 text-sm sm:text-base leading-relaxed ${
            isLight ? 'text-[#4E463A]' : 'text-[#B4A994]'
          }`}
        >
          {description}
        </p>
      )}
    </div>
  );
}

export function StockText({ status, qty }: { status: ProductStatus; qty?: number }) {
  if (status === 'Hidden') {
    return <span className="text-[#9E9585]">Hidden</span>;
  }
  if (status === 'Made to Order') {
    return <span className="text-[#DFC378]">Made to Order</span>;
  }
  if (status === 'Low Stock' || (typeof qty === 'number' && qty > 0 && qty <= 2)) {
    return <span className="text-[#E0A95E]">Low Stock</span>;
  }
  return <span className="text-[#C8D8B2]">In Stock</span>;
}

export function StarRatingDisplay({ rating }: { rating: number }) {
  const safe = Math.max(1, Math.min(5, Math.round(rating)));
  return (
    <span className="inline-flex items-center gap-0.5 text-sm" aria-label={`${safe} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={n <= safe ? 'opacity-100' : 'opacity-25'} aria-hidden="true">
          ⭐
        </span>
      ))}
    </span>
  );
}

export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = 'Delete',
  busy = false,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  busy?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="w-full max-w-md bg-[#151310] border border-[#2A251C] p-6 animate-fade-in">
        <h3 id="confirm-modal-title" className="font-display text-xl text-[#F5EFE2] mb-2">
          {title}
        </h3>
        <p className="text-sm text-[#B4A994] leading-relaxed mb-6">{message}</p>
        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            className="px-4 py-2 text-sm text-[#F5EFE2] border border-[#2A251C] hover:border-[#C9A44C]/60 transition-colors cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className="px-5 py-2 text-sm font-semibold bg-[#8F2D2D] text-[#F5EFE2] hover:bg-[#A93838] transition-colors cursor-pointer disabled:opacity-50"
          >
            {busy ? 'Working...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function ToastStack({
  toasts,
  onDismiss,
}: {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}) {
  if (toasts.length === 0) return null;
  return (
    <div className="fixed top-20 right-4 z-[60] flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)] pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className={`pointer-events-auto flex items-start justify-between gap-3 px-4 py-3 text-sm border animate-fade-in shadow-xl ${
            toast.tone === 'success'
              ? 'bg-[#171A13] border-[#6F8F54] text-[#F5EFE2]'
              : toast.tone === 'error'
                ? 'bg-[#221414] border-[#B24A4A] text-[#F5EFE2]'
                : 'bg-[#1A1610] border-[#C9A44C] text-[#F5EFE2]'
          }`}
        >
          <span className="flex items-start gap-2 leading-snug">
            <span aria-hidden="true">
              {toast.tone === 'success' ? '✅' : toast.tone === 'error' ? '⚠️' : '✨'}
            </span>
            <span>{toast.text}</span>
          </span>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            className="text-[#B4A994] hover:text-[#F5EFE2] text-xs cursor-pointer shrink-0"
            aria-label="Dismiss message"
          >
            ✖️
          </button>
        </div>
      ))}
    </div>
  );
}
