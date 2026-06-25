import type { Source } from "@/lib/types";

interface ScrapeStatusProps {
  total: number;
  lastScrapedAt: string | null;
  countsBySource: Record<Source, number>;
  errors: string[];
  isLoading: boolean;
}

function formatTimestamp(value: string | null): string {
  if (!value) return "Never";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("nl-BE", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function ScrapeStatus({
  total,
  lastScrapedAt,
  countsBySource,
  errors,
  isLoading,
}: ScrapeStatusProps) {
  return (
    <section className="rounded-2xl border border-zinc-200 bg-zinc-50 p-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-wide text-zinc-500">Status</p>
          <p className="text-lg font-semibold text-zinc-900">
            {isLoading ? "Scraping marketplaces..." : `${total} listings loaded`}
          </p>
          <p className="text-sm text-zinc-600">Last scrape: {formatTimestamp(lastScrapedAt)}</p>
        </div>

        <div className="flex flex-wrap gap-2 text-sm">
          <span className="rounded-full bg-white px-3 py-1 text-zinc-700 ring-1 ring-zinc-200">
            2dehands: {countsBySource["2dehands"]}
          </span>
          <span className="rounded-full bg-white px-3 py-1 text-zinc-700 ring-1 ring-zinc-200">
            Marktplaats: {countsBySource.marktplaats}
          </span>
        </div>
      </div>

      {errors.length > 0 && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {errors.map((error) => (
            <p key={error}>{error}</p>
          ))}
        </div>
      )}
    </section>
  );
}
