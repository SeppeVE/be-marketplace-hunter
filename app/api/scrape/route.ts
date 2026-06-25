import { NextResponse } from "next/server";
import { z } from "zod";
import { getListingCountBySource, getLastScrapedAt, getListings, upsertListings } from "@/lib/db";
import { getScrapeCooldownRemaining, runScrape } from "@/lib/scrapers";

export const runtime = "nodejs";

const scrapeSchema = z.object({
  query: z.string().trim().min(1).max(120).default("PS5 Pro"),
  sources: z
    .array(z.enum(["2dehands", "marktplaats"]))
    .min(1)
    .default(["2dehands", "marktplaats"]),
  maxPerSource: z.number().int().min(1).max(120).optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const input = scrapeSchema.parse(body);

    const { listings, result } = await runScrape(input);
    const { added, updated } = upsertListings(listings);

    return NextResponse.json({
      ...result,
      added,
      updated,
      total: listings.length,
      lastScrapedAt: getLastScrapedAt(input.query),
      countsBySource: getListingCountBySource(input.query),
      cooldownSeconds: Math.ceil(getScrapeCooldownRemaining() / 1000),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Scrape failed";
    const status = message.includes("wait") ? 429 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
