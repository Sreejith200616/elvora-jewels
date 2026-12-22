import React from 'react';
import { formatWeight } from '../lib/utils';
import { SafeImage, StockText } from './Common';
import type { Product } from '../types';

export function ProductCard({
  product,
  onSelect,
}: {
  product: Product;
  onSelect: (id: string) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(product.id)}
      className="group flex flex-col text-left bg-[#151310] border border-[#2A251C] hover:border-[#C9A44C]/60 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer w-full"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0E0C0A]">
        <SafeImage
          src={product.imageUrl}
          alt={product.name}
          fallbackLabel={product.name}
          fallbackEmoji="💍"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>

      <div className="flex flex-col flex-1 p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-[#B4A994] mb-1.5">
          <span className="tracking-[0.14em] uppercase truncate">{product.category}</span>
          <span className="shrink-0">
            <StockText status={product.status} qty={product.stockQty} />
          </span>
        </div>

        <h3 className="font-display text-lg text-[#F5EFE2] group-hover:text-[#DFC378] transition-colors leading-snug mb-3 line-clamp-1">
          {product.name}
        </h3>

        <div className="mt-auto pt-3 border-t border-[#2A251C] flex items-center justify-between gap-2 text-xs text-[#B4A994] tabular-nums">
          <span>
            {product.purity} <span aria-hidden="true">·</span> {formatWeight(product.weightGrams)}
          </span>
          <span className="text-[#C9A44C] font-medium whitespace-nowrap">
            View details →
          </span>
        </div>
      </div>
    </button>
  );
}
