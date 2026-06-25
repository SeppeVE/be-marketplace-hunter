"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Filters } from "@/components/Filters";
import { ListingCard } from "@/components/ListingCard";
import { ScrapeStatus } from "@/components/ScrapeStatus";
import { SearchBar } from "@/components/SearchBar";
import type { Listing, Source } from "@/lib/types";

const DEFAULT_QUERY = "PS5 Pro";

export default function DashboardPage() {
  const [query, setQuery] = useState(DEFAULT_QUERY);
  const [sources, setSources] = useState<Source[]>(["2dehands", "marktplaats"]);
  const [listings, setListings] = useState<Listing[]>([]);
  const [lastScrapedAt, setLastScrapedAt] = useState<string | null>(null);
  const [countsBySource, setCountsBySource] = useState<Record<Source, number>>({
    "2dehands": 0,
    marktplaats: 0,
  });
  const [errors, setErrors] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState<"price_asc" | "price_desc" | "newest">("newest");
  const [sourceFilter, setSourceFilter] = useState<Source | "all">("all");

  const loadListings = useCallback(async () => {
    const params = new URLSearchParams({
      searchQuery: query.trim(),
      sort,
    });

    if (sourceFilter !== "all") {
      params.set("sources", sourceFilter);
    }
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);

    const response = await fetch(`/api/listings?${params.toString()}`);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error ?? "Failed to load listings");
    }

    setListings(data.listings ?? []);
    setLastScrapedAt(data.lastScrapedAt ?? null);
    setCountsBySource(
      data.countsBySource ?? { "2dehands": 0, marktplaats: 0 },
    );
  }, [query, sort, sourceFilter, minPrice, maxPrice]);

  useEffect(() => {
    loadListings().catch((error: Error) => {
      setErrors([error.message]);
    });
  }, [loadListings]);

  async function handleScrape() {
    setIsLoading(true);
    setErrors([]);

    try {
      const response = await fetch("/api/scrape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: query.trim(),
          sources,
          maxPerSource: 60,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error ?? "Scrape failed");
      }

      if (data.errors?.length) {
        setErrors(
          data.errors.map(
            (item: { source: string; message: string }) =>
              `${item.source}: ${item.message}`,
          ),
        );
      }

      await loadListings();
    } catch (error) {
      setErrors([error instanceof Error ? error.message : "Scrape failed"]);
    } finally {
      setIsLoading(false);
    }
  }

  const subtitle = useMemo(() => {
    if (listings.length === 0) {
      return "Run a scrape to hunt for deals across Belgian marketplaces.";
    }
    return `Showing ${listings.length} results for "${query.trim()}".`;
  }, [listings.length, query]);

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <header className="space-y-2">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700">
          Belgian Marketplace Hunter
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">
          Find the best second-hand deals
        </h1>
        <p className="max-w-2xl text-zinc-600">{subtitle}</p>
      </header>

      <SearchBar
        query={query}
        sources={sources}
        isLoading={isLoading}
        onQueryChange={setQuery}
        onSourcesChange={setSources}
        onScrape={handleScrape}
      />

      <ScrapeStatus
        total={listings.length}
        lastScrapedAt={lastScrapedAt}
        countsBySource={countsBySource}
        errors={errors}
        isLoading={isLoading}
      />

      <Filters
        minPrice={minPrice}
        maxPrice={maxPrice}
        sort={sort}
        sourceFilter={sourceFilter}
        onMinPriceChange={setMinPrice}
        onMaxPriceChange={setMaxPrice}
        onSortChange={setSort}
        onSourceFilterChange={setSourceFilter}
      />

      {listings.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-zinc-300 bg-white p-10 text-center">
          <h2 className="text-xl font-semibold text-zinc-900">No listings yet</h2>
          <p className="mt-2 text-zinc-600">
            Start with the default PS5 Pro search or enter your own query, then click
            Scrape now.
          </p>
        </section>
      ) : (
        <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {listings.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </section>
      )}
    </main>
  );
}
