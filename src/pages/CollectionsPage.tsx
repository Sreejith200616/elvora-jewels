import React, { useMemo, useState } from 'react';
import { useApp } from '../lib/store';
import { ProductCard } from '../components/ProductCard';
import { SectionHeading } from '../components/Common';
import { PRODUCT_CATEGORIES, PURITY_OPTIONS } from '../types';

export function CollectionsPage() {
  const { products, navigate, usingSampleFallback } = useApp();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [purity, setPurity] = useState<string>('All');
  const [availability, setAvailability] = useState<string>('All');

  const activeCategories = useMemo(() => {
    const present = new Set(products.map((p) => p.category));
    return ['All', ...PRODUCT_CATEGORIES.filter((c) => present.has(c))];
  }, [products]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (purity !== 'All' && p.purity !== purity) return false;
      if (availability !== 'All' && p.status !== availability) return false;
      if (q) {
        const hay = `${p.name} ${p.sku} ${p.category} ${p.purity} ${p.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, search, category, purity, availability]);

  const resetFilters = () => {
    setSearch('');
    setCategory('All');
    setPurity('All');
    setAvailability('All');
  };

  return (
    <div className="py-14 sm:py-20 bg-[#0B0A08] min-h-[70vh] animate-fade-in">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          kicker="Our Products"
          title="Gold Jewellery Collections"
          description="Browse handcrafted designs with purity, approximate weight, and available sizes. Enquire directly via WhatsApp or form for daily gold pricing."
        />

        {usingSampleFallback.products && (
          <p className="mt-4 text-xs text-[#B4A994]">
            ℹ️ Displaying sample showcase designs. Owner can customize or replace these anytime from the Admin Panel.
          </p>
        )}

        {/* Filter & Search Bar */}
        <div className="mt-10 bg-[#151310] border border-[#2A251C] p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-6 relative">
              <label htmlFor="product-search" className="sr-only">
                Search jewellery designs
              </label>
              <span
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm pointer-events-none"
                aria-hidden="true"
              >
                🔍
              </span>
              <input
                id="product-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by design name, SKU, or style..."
                className="w-full bg-[#0B0A08] border border-[#2A251C] pl-10 pr-4 py-2.5 text-sm text-[#F5EFE2] placeholder-[#7B7364] focus:border-[#C9A44C] outline-none"
              />
            </div>

            <div className="md:col-span-3">
              <label htmlFor="purity-filter" className="sr-only">
                Filter by purity
              </label>
              <select
                id="purity-filter"
                value={purity}
                onChange={(e) => setPurity(e.target.value)}
                className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2.5 text-sm text-[#F5EFE2] focus:border-[#C9A44C] outline-none"
              >
                <option value="All">All Purities</option>
                {PURITY_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <label htmlFor="availability-filter" className="sr-only">
                Filter by availability
              </label>
              <select
                id="availability-filter"
                value={availability}
                onChange={(e) => setAvailability(e.target.value)}
                className="w-full bg-[#0B0A08] border border-[#2A251C] px-3 py-2.5 text-sm text-[#F5EFE2] focus:border-[#C9A44C] outline-none"
              >
                <option value="All">All Availability</option>
                <option value="In Stock">In Stock</option>
                <option value="Low Stock">Low Stock</option>
                <option value="Made to Order">Made to Order</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-1">
            {activeCategories.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3.5 py-1.5 text-xs whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#C9A44C] text-[#0B0A08] border-[#C9A44C] font-semibold'
                      : 'bg-[#0B0A08] text-[#B4A994] border-[#2A251C] hover:border-[#C9A44C]/50 hover:text-[#F5EFE2]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Results count */}
        <div className="mt-6 mb-6 flex items-center justify-between text-xs text-[#B4A994]">
          <p className="tabular-nums">
            Showing {filtered.length} {filtered.length === 1 ? 'design' : 'designs'}
          </p>
          {(search || category !== 'All' || purity !== 'All' || availability !== 'All') && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-[#DFC378] hover:underline cursor-pointer"
            >
              Clear filters
            </button>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className="bg-[#151310] border border-[#2A251C] p-14 text-center">
            <p className="text-3xl mb-3" aria-hidden="true">🔎</p>
            <h3 className="font-display text-xl text-[#F5EFE2] mb-2">No matching designs found</h3>
            <p className="text-sm text-[#B4A994] mb-6">
              Try clearing your filters or message us directly for a customized gold ornament.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="px-6 py-2.5 bg-[#C9A44C] text-[#0B0A08] text-xs font-semibold tracking-wider uppercase cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {filtered.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelect={(id) => navigate('product', id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
