import Database from "better-sqlite3";
import fs from "fs";
import path from "path";
import type { Listing, ListingsQuery, Source } from "./types";

const DEFAULT_DB_PATH = path.join(process.cwd(), "data", "listings.db");

function getDbPath(): string {
  return process.env.DATABASE_PATH ?? DEFAULT_DB_PATH;
}

let db: Database.Database | null = null;

function ensureDbDir(dbPath: string): void {
  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

export function getDb(): Database.Database {
  if (db) return db;

  const dbPath = getDbPath();
  ensureDbDir(dbPath);
  db = new Database(dbPath);
  db.pragma("journal_mode = WAL");

  db.exec(`
    CREATE TABLE IF NOT EXISTS listings (
      id TEXT PRIMARY KEY,
      source TEXT NOT NULL,
      external_id TEXT NOT NULL,
      title TEXT NOT NULL,
      price_cents INTEGER,
      currency TEXT NOT NULL DEFAULT 'EUR',
      location TEXT,
      url TEXT NOT NULL,
      image_url TEXT,
      posted_at TEXT,
      scraped_at TEXT NOT NULL,
      search_query TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_listings_search_query ON listings(search_query);
    CREATE INDEX IF NOT EXISTS idx_listings_source ON listings(source);
    CREATE INDEX IF NOT EXISTS idx_listings_price ON listings(price_cents);
    CREATE INDEX IF NOT EXISTS idx_listings_scraped_at ON listings(scraped_at);
  `);

  return db;
}

const upsertStmt = () =>
  getDb().prepare(`
    INSERT INTO listings (
      id, source, external_id, title, price_cents, currency,
      location, url, image_url, posted_at, scraped_at, search_query
    ) VALUES (
      @id, @source, @externalId, @title, @priceCents, @currency,
      @location, @url, @imageUrl, @postedAt, @scrapedAt, @searchQuery
    )
    ON CONFLICT(id) DO UPDATE SET
      title = excluded.title,
      price_cents = excluded.price_cents,
      location = excluded.location,
      url = excluded.url,
      image_url = excluded.image_url,
      posted_at = excluded.posted_at,
      scraped_at = excluded.scraped_at,
      search_query = excluded.search_query
  `);

export function upsertListings(listings: Listing[]): { added: number; updated: number } {
  const database = getDb();
  const existingIds = new Set(
    listings
      .map((l) => l.id)
      .filter((id) => database.prepare("SELECT 1 FROM listings WHERE id = ?").get(id)),
  );

  const stmt = upsertStmt();
  const tx = database.transaction((rows: Listing[]) => {
    for (const row of rows) {
      stmt.run({
        id: row.id,
        source: row.source,
        externalId: row.externalId,
        title: row.title,
        priceCents: row.priceCents,
        currency: row.currency,
        location: row.location,
        url: row.url,
        imageUrl: row.imageUrl,
        postedAt: row.postedAt,
        scrapedAt: row.scrapedAt,
        searchQuery: row.searchQuery,
      });
    }
  });

  tx(listings);

  const updated = listings.filter((l) => existingIds.has(l.id)).length;
  return { added: listings.length - updated, updated };
}

export function getListings(query: ListingsQuery = {}): Listing[] {
  const conditions: string[] = [];
  const params: Record<string, string | number> = {};

  if (query.searchQuery) {
    conditions.push("search_query = @searchQuery");
    params.searchQuery = query.searchQuery;
  }

  if (query.sources?.length) {
    const placeholders = query.sources.map((_, i) => `@source${i}`).join(", ");
    conditions.push(`source IN (${placeholders})`);
    query.sources.forEach((source, i) => {
      params[`source${i}`] = source;
    });
  }

  if (query.minPriceCents !== undefined) {
    conditions.push("price_cents >= @minPriceCents");
    params.minPriceCents = query.minPriceCents;
  }

  if (query.maxPriceCents !== undefined) {
    conditions.push("price_cents <= @maxPriceCents");
    params.maxPriceCents = query.maxPriceCents;
  }

  let orderBy = "scraped_at DESC";
  if (query.sort === "price_asc") {
    orderBy = "price_cents ASC NULLS LAST";
  } else if (query.sort === "price_desc") {
    orderBy = "price_cents DESC NULLS LAST";
  } else if (query.sort === "newest") {
    orderBy = "posted_at DESC NULLS LAST, scraped_at DESC";
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const sql = `
    SELECT
      id, source, external_id AS externalId, title, price_cents AS priceCents,
      currency, location, url, image_url AS imageUrl, posted_at AS postedAt,
      scraped_at AS scrapedAt, search_query AS searchQuery
    FROM listings
    ${where}
    ORDER BY ${orderBy}
  `;

  return getDb().prepare(sql).all(params) as Listing[];
}

export function getLastScrapedAt(searchQuery?: string): string | null {
  const sql = searchQuery
    ? "SELECT MAX(scraped_at) AS lastScraped FROM listings WHERE search_query = ?"
    : "SELECT MAX(scraped_at) AS lastScraped FROM listings";
  const row = searchQuery
    ? (getDb().prepare(sql).get(searchQuery) as { lastScraped: string | null })
    : (getDb().prepare(sql).get() as { lastScraped: string | null });
  return row?.lastScraped ?? null;
}

export function getListingCountBySource(
  searchQuery?: string,
): Record<Source, number> {
  const sql = searchQuery
    ? "SELECT source, COUNT(*) AS count FROM listings WHERE search_query = ? GROUP BY source"
    : "SELECT source, COUNT(*) AS count FROM listings GROUP BY source";
  const rows = searchQuery
    ? (getDb().prepare(sql).all(searchQuery) as Array<{ source: Source; count: number }>)
    : (getDb().prepare(sql).all() as Array<{ source: Source; count: number }>);

  return {
    "2dehands": rows.find((r) => r.source === "2dehands")?.count ?? 0,
    marktplaats: rows.find((r) => r.source === "marktplaats")?.count ?? 0,
  };
}
