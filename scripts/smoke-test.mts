import { upsertListings } from "../lib/db.js";
import { buildSearchApiUrl, normalizeListings } from "../lib/normalize.js";
import { fetchSearchApi } from "../lib/firecrawl.js";

async function smokeTestSource(
  source: "2dehands" | "marktplaats",
  query: string,
): Promise<void> {
  const url = buildSearchApiUrl(source, query, 0, 5);
  const response = await fetchSearchApi(url);
  const listings = normalizeListings(
    response.listings ?? [],
    source,
    query,
    new Date().toISOString(),
  );

  console.log(`[${source}] fetched ${listings.length} listings`);
  if (listings[0]) {
    console.log(`  sample: ${listings[0].title} - €${(listings[0].priceCents ?? 0) / 100}`);
  }
}

async function main() {
  const query = "PS5 Pro";
  console.log(`Smoke test for query: "${query}"`);

  await smokeTestSource("2dehands", query);
  await smokeTestSource("marktplaats", query);

  const url = buildSearchApiUrl("2dehands", query, 0, 10);
  const response = await fetchSearchApi(url);
  const listings = normalizeListings(
    response.listings ?? [],
    "2dehands",
    query,
    new Date().toISOString(),
  );
  const { added, updated } = upsertListings(listings);
  console.log(`SQLite upsert: ${added} added, ${updated} updated`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
