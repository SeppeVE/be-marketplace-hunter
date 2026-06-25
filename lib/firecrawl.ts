import Firecrawl from "@mendable/firecrawl-js";
import type { RawSearchResponse } from "./types";

let client: Firecrawl | null = null;

export function getFirecrawlClient(): Firecrawl {
  const apiKey = process.env.FIRECRAWL_API_KEY;
  if (!apiKey) {
    throw new Error(
      "FIRECRAWL_API_KEY is not set. Copy .env.example to .env and add your key.",
    );
  }

  if (!client) {
    client = new Firecrawl({ apiKey });
  }

  return client;
}

function parseJsonPayload(text: string): RawSearchResponse | null {
  try {
    return JSON.parse(text) as RawSearchResponse;
  } catch {
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start === -1 || end === -1 || end <= start) return null;
    try {
      return JSON.parse(text.slice(start, end + 1)) as RawSearchResponse;
    } catch {
      return null;
    }
  }
}

async function fetchSearchApiDirect(url: string): Promise<RawSearchResponse> {
  const response = await fetch(url, {
    headers: {
      Accept: "application/json",
      "User-Agent": "be-marketplace-hunter/1.0",
    },
    next: { revalidate: 0 },
  });

  if (!response.ok) {
    throw new Error(`Search API returned ${response.status}`);
  }

  return (await response.json()) as RawSearchResponse;
}

export async function fetchSearchApi(url: string): Promise<RawSearchResponse> {
  const apiKey = process.env.FIRECRAWL_API_KEY;

  if (apiKey) {
    try {
      const firecrawl = getFirecrawlClient();
      const result = await firecrawl.scrape(url, {
        formats: ["markdown"],
        onlyMainContent: false,
      });

      const markdown = result.markdown ?? "";
      const parsed = parseJsonPayload(markdown);
      if (parsed?.listings) {
        return parsed;
      }
    } catch {
      // Fall through to direct API fetch.
    }
  }

  return fetchSearchApiDirect(url);
}
