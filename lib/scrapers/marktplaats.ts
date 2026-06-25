import { fetchSearchApi } from "../firecrawl";
import { buildSearchApiUrl, normalizeListings } from "../normalize";
import type { Listing, Source } from "../types";

const SOURCE: Source = "marktplaats";
const PAGE_SIZE = 30;

export async function scrapeMarktplaats(
  query: string,
  maxPerSource = 60,
): Promise<Listing[]> {
  const scrapedAt = new Date().toISOString();
  const listings: Listing[] = [];
  let offset = 0;

  while (listings.length < maxPerSource) {
    const url = buildSearchApiUrl(SOURCE, query, offset, PAGE_SIZE);
    const response = await fetchSearchApi(url);
    const batch = response.listings ?? [];

    if (batch.length === 0) break;

    listings.push(...normalizeListings(batch, SOURCE, query, scrapedAt));

    if (batch.length < PAGE_SIZE) break;
    offset += PAGE_SIZE;
  }

  return listings.slice(0, maxPerSource);
}
