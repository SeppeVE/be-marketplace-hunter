import type { Listing, ScrapeRequest, ScrapeResult, Source } from "../types";
import { scrape2dehands } from "./twodehands";
import { scrapeMarktplaats } from "./marktplaats";

const SCRAPER_MAP: Record<
  Source,
  (query: string, maxPerSource: number) => Promise<Listing[]>
> = {
  "2dehands": scrape2dehands,
  marktplaats: scrapeMarktplaats,
};

let lastScrapeAt = 0;
const COOLDOWN_MS = 30_000;

export function getScrapeCooldownRemaining(): number {
  const elapsed = Date.now() - lastScrapeAt;
  return Math.max(0, COOLDOWN_MS - elapsed);
}

export async function runScrape(request: ScrapeRequest): Promise<{
  listings: Listing[];
  result: ScrapeResult;
}> {
  const cooldown = getScrapeCooldownRemaining();
  if (cooldown > 0) {
    throw new Error(`Please wait ${Math.ceil(cooldown / 1000)}s before scraping again.`);
  }

  lastScrapeAt = Date.now();

  const maxPerSource = request.maxPerSource ?? 60;
  const listings: Listing[] = [];
  const errors: ScrapeResult["errors"] = [];

  await Promise.all(
    request.sources.map(async (source) => {
      try {
        const scraper = SCRAPER_MAP[source];
        const batch = await scraper(request.query, maxPerSource);
        listings.push(...batch);
      } catch (error) {
        errors.push({
          source,
          message: error instanceof Error ? error.message : "Unknown scrape error",
        });
      }
    }),
  );

  return {
    listings,
    result: {
      added: 0,
      updated: 0,
      errors,
    },
  };
}
