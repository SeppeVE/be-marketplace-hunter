"use client";

import type { Source } from "@/lib/types";

interface SearchBarProps {
  query: string;
  sources: Source[];
  isLoading: boolean;
  onQueryChange: (value: string) => void;
  onSourcesChange: (sources: Source[]) => void;
  onScrape: () => void;
}

const ALL_SOURCES: Source[] = ["2dehands", "marktplaats"];

export function SearchBar({
  query,
  sources,
  isLoading,
  onQueryChange,
  onSourcesChange,
  onScrape,
}: SearchBarProps) {
  function toggleSource(source: Source) {
    if (sources.includes(source)) {
      const next = sources.filter((item) => item !== source);
      onSourcesChange(next.length ? next : [source]);
      return;
    }
    onSourcesChange([...sources, source]);
  }

  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
        <label className="flex-1">
          <span className="mb-2 block text-sm font-medium text-zinc-700">Search query</span>
          <input
            type="text"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="PS5 Pro"
            className="w-full rounded-xl border border-zinc-300 px-4 py-3 text-zinc-900 outline-none ring-zinc-900 transition focus:ring-2"
          />
        </label>

        <button
          type="button"
          onClick={onScrape}
          disabled={isLoading || !query.trim()}
          className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-zinc-300"
        >
          {isLoading ? "Scraping..." : "Scrape now"}
        </button>
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        {ALL_SOURCES.map((source) => {
          const active = sources.includes(source);
          return (
            <button
              key={source}
              type="button"
              onClick={() => toggleSource(source)}
              className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                active
                  ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                  : "border-zinc-300 bg-white text-zinc-600 hover:border-zinc-400"
              }`}
            >
              {source === "2dehands" ? "2dehands.be" : "marktplaats.nl"}
            </button>
          );
        })}
      </div>
    </section>
  );
}
