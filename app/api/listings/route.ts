import { NextResponse } from "next/server";
import { z } from "zod";
import { getLastScrapedAt, getListingCountBySource, getListings } from "@/lib/db";

export const runtime = "nodejs";

const querySchema = z.object({
  searchQuery: z.string().optional(),
  sources: z
    .string()
    .optional()
    .transform((value) =>
      value ? (value.split(",").filter(Boolean) as Array<"2dehands" | "marktplaats">) : undefined,
    ),
  minPrice: z.coerce.number().optional(),
  maxPrice: z.coerce.number().optional(),
  sort: z.enum(["price_asc", "price_desc", "newest"]).optional(),
});

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const parsed = querySchema.parse({
      searchQuery: searchParams.get("searchQuery") ?? undefined,
      sources: searchParams.get("sources") ?? undefined,
      minPrice: searchParams.get("minPrice") ?? undefined,
      maxPrice: searchParams.get("maxPrice") ?? undefined,
      sort: searchParams.get("sort") ?? undefined,
    });

    const listings = getListings({
      searchQuery: parsed.searchQuery,
      sources: parsed.sources,
      minPriceCents:
        parsed.minPrice !== undefined ? Math.round(parsed.minPrice * 100) : undefined,
      maxPriceCents:
        parsed.maxPrice !== undefined ? Math.round(parsed.maxPrice * 100) : undefined,
      sort: parsed.sort,
    });

    return NextResponse.json({
      listings,
      total: listings.length,
      lastScrapedAt: getLastScrapedAt(parsed.searchQuery),
      countsBySource: getListingCountBySource(parsed.searchQuery),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load listings";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
