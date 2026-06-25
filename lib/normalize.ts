import type { Listing, RawMarktplaatsListing, Source } from "./types";

const SOURCE_BASE_URL: Record<Source, string> = {
  "2dehands": "https://www.2dehands.be",
  marktplaats: "https://www.marktplaats.nl",
};

function resolveUrl(base: string, vipUrl?: string): string | null {
  if (!vipUrl) return null;
  if (vipUrl.startsWith("http")) return vipUrl;
  return `${base}${vipUrl.startsWith("/") ? "" : "/"}${vipUrl}`;
}

function extractExternalId(item: RawMarktplaatsListing, url: string | null): string {
  if (item.itemId) return String(item.itemId);
  const match = url?.match(/\/v\/[^/]+\/m(\d+)/i) ?? url?.match(/m(\d+)\.html/i);
  if (match?.[1]) return match[1];
  return Buffer.from(`${item.title ?? "listing"}-${url ?? ""}`).toString("base64url");
}

function extractLocation(
  location: RawMarktplaatsListing["location"],
): string | null {
  if (!location) return null;
  if (typeof location === "string") return location;
  const parts = [location.cityName, location.countryName].filter(Boolean);
  return parts.length ? parts.join(", ") : null;
}

function extractPriceCents(item: RawMarktplaatsListing): number | null {
  if (typeof item.priceInfo?.priceCents === "number") {
    return item.priceInfo.priceCents;
  }
  const amount = item.priceInfo?.price?.amount;
  if (typeof amount === "number") {
    return Math.round(amount * 100);
  }
  return null;
}

export function normalizeListing(
  item: RawMarktplaatsListing,
  source: Source,
  searchQuery: string,
  scrapedAt: string,
): Listing | null {
  const title = item.title?.trim();
  if (!title) return null;

  const base = SOURCE_BASE_URL[source];
  const url = resolveUrl(base, item.vipUrl);
  if (!url) return null;

  const externalId = extractExternalId(item, url);

  return {
    id: `${source}:${externalId}`,
    source,
    externalId,
    title,
    priceCents: extractPriceCents(item),
    currency: "EUR",
    location: extractLocation(item.location),
    url,
    imageUrl: item.imageUrls?.[0]
      ? item.imageUrls[0].startsWith("//")
        ? `https:${item.imageUrls[0]}`
        : item.imageUrls[0]
      : null,
    postedAt: item.date ?? null,
    scrapedAt,
    searchQuery,
  };
}

export function normalizeListings(
  items: RawMarktplaatsListing[],
  source: Source,
  searchQuery: string,
  scrapedAt: string,
): Listing[] {
  return items
    .map((item) => normalizeListing(item, source, searchQuery, scrapedAt))
    .filter((item): item is Listing => item !== null);
}

export function buildSearchApiUrl(
  source: Source,
  query: string,
  offset: number,
  limit = 30,
): string {
  const base = SOURCE_BASE_URL[source];
  const params = new URLSearchParams({
    query,
    limit: String(limit),
    offset: String(offset),
    searchInTitleAndDescription: "true",
    sortBy: "SORT_INDEX",
    sortOrder: "DECREASING",
  });

  return `${base}/lrp/api/search?${params.toString()}`;
}

export function buildSearchPageUrl(source: Source, query: string): string {
  const base = SOURCE_BASE_URL[source];
  const encoded = encodeURIComponent(query).replace(/%20/g, "+");
  return `${base}/q/${encoded}/`;
}
