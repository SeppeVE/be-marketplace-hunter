"use client";

import type { Source } from "@/lib/types";

interface FiltersProps {
  minPrice: string;
  maxPrice: string;
  sort: "price_asc" | "price_desc" | "newest";
  sourceFilter: Source | "all";
  onMinPriceChange: (value: string) => void;
  onMaxPriceChange: (value: string) => void;
  onSortChange: (value: "price_asc" | "price_desc" | "newest") => void;
  onSourceFilterChange: (value: Source | "all") => void;
}

export function Filters({
  minPrice,
  maxPrice,
  sort,
  sourceFilter,
  onMinPriceChange,
  onMaxPriceChange,
  onSortChange,
  onSourceFilterChange,
}: FiltersProps) {
  return (
    <section className="grid gap-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm md:grid-cols-4">
      <label>
        <span className="mb-2 block text-sm font-medium text-zinc-700">Min price (€)</span>
        <input
          type="number"
          min="0"
          value={minPrice}
          onChange={(event) => onMinPriceChange(event.target.value)}
          className="w-full rounded-xl border border-zinc-300 px-3 py-2.5 outline-none ring-zinc-900 focus:ring-2"
        />
      </label>

      <label>
        <span className="mb-2 block text-sm font-medium text-zinc-700">Max price (€)</span>
        <input
          type="number"
          min="0"
          value={maxPrice}
          onChange={(event) => onMaxPriceChange(event.target.value)}
          className="w-full rounded-xl border border-zinc-300 px-3 py-2.5 outline-none ring-zinc-900 focus:ring-2"
        />
      </label>

      <label>
        <span className="mb-2 block text-sm font-medium text-zinc-700">Sort by</span>
        <select
          value={sort}
          onChange={(event) =>
            onSortChange(event.target.value as "price_asc" | "price_desc" | "newest")
          }
          className="w-full rounded-xl border border-zinc-300 px-3 py-2.5 outline-none ring-zinc-900 focus:ring-2"
        >
          <option value="newest">Newest</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
        </select>
      </label>

      <label>
        <span className="mb-2 block text-sm font-medium text-zinc-700">Source</span>
        <select
          value={sourceFilter}
          onChange={(event) =>
            onSourceFilterChange(event.target.value as Source | "all")
          }
          className="w-full rounded-xl border border-zinc-300 px-3 py-2.5 outline-none ring-zinc-900 focus:ring-2"
        >
          <option value="all">All sources</option>
          <option value="2dehands">2dehands</option>
          <option value="marktplaats">Marktplaats</option>
        </select>
      </label>
    </section>
  );
}
