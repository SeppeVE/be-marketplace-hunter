export type Source = "2dehands" | "marktplaats";

export interface Listing {
  id: string;
  source: Source;
  externalId: string;
  title: string;
  priceCents: number | null;
  currency: "EUR";
  location: string | null;
  url: string;
  imageUrl: string | null;
  postedAt: string | null;
  scrapedAt: string;
  searchQuery: string;
}

export interface ScrapeRequest {
  query: string;
  sources: Source[];
  maxPerSource?: number;
}

export interface ScrapeResult {
  added: number;
  updated: number;
  errors: Array<{ source: Source; message: string }>;
}

export interface ListingsQuery {
  searchQuery?: string;
  sources?: Source[];
  minPriceCents?: number;
  maxPriceCents?: number;
  sort?: "price_asc" | "price_desc" | "newest";
}

export interface RawMarktplaatsListing {
  itemId?: string;
  title?: string;
  priceInfo?: {
    priceCents?: number;
    price?: { amount?: number };
  };
  location?: { cityName?: string; countryName?: string } | string;
  vipUrl?: string;
  imageUrls?: string[];
  date?: string;
}

export interface RawSearchResponse {
  listings?: RawMarktplaatsListing[];
  totalResultCount?: number;
}
