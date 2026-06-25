import type { Listing } from "@/lib/types";
import { SourceBadge } from "./SourceBadge";

function formatPrice(priceCents: number | null): string {
  if (priceCents === null) return "Price on request";
  return new Intl.NumberFormat("nl-BE", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(priceCents / 100);
}

function formatDate(value: string | null): string {
  if (!value) return "Unknown date";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("nl-BE", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function ListingCard({ listing }: { listing: Listing }) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-[4/3] bg-zinc-100">
        {listing.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={listing.imageUrl}
            alt={listing.title}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-zinc-400">
            No image
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-2 text-base font-semibold text-zinc-900">
            {listing.title}
          </h3>
          <SourceBadge source={listing.source} />
        </div>

        <div className="space-y-1 text-sm text-zinc-600">
          <p className="text-lg font-bold text-zinc-900">{formatPrice(listing.priceCents)}</p>
          <p>{listing.location ?? "Location unknown"}</p>
          <p>Posted {formatDate(listing.postedAt)}</p>
        </div>

        <a
          href={listing.url}
          target="_blank"
          rel="noreferrer"
          className="mt-auto inline-flex items-center justify-center rounded-xl bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-700"
        >
          View listing
        </a>
      </div>
    </article>
  );
}
