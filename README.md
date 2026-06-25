# Belgian Marketplace Hunter

Personal deal-hunting dashboard that scrapes **2dehands.be** and **marktplaats.nl** using [Firecrawl](https://firecrawl.dev), stores normalized listings in SQLite, and lets you filter results in a simple web UI.

Default search: **PS5 Pro** (custom queries supported).

## Features

- Scrape 2dehands.be and marktplaats.nl in parallel via Firecrawl
- Custom search query input
- SQLite persistence with upsert on repeat scrapes
- Filter by price, source, and sort order
- 30-second cooldown between scrape runs

## Prerequisites

- Node.js 20+
- A Firecrawl API key

## Setup

```bash
cd be-marketplace-hunter
cp .env.example .env
```

Authenticate Firecrawl (pick one):

```bash
npx firecrawl-cli login --browser
# or add FIRECRAWL_API_KEY=fc-... to .env
```

Install and run:

```bash
npm install
npm run dev
```

Open [http://localhost:3002](http://localhost:3002).

> **Note:** Port 3000 is often used by other apps in this workspace (e.g. CassetteCulture/Nuxt). This project defaults to **3002** to avoid conflicts. If you see a Nuxt loading screen, you're on the wrong port or project folder.

## Usage

1. Enter a search query (default: `PS5 Pro`)
2. Choose sources: 2dehands, Marktplaats, or both
3. Click **Scrape now**
4. Filter and sort results in the dashboard

## API

### `POST /api/scrape`

```json
{
  "query": "PS5 Pro",
  "sources": ["2dehands", "marktplaats"],
  "maxPerSource": 60
}
```

### `GET /api/listings`

Query params: `searchQuery`, `sources`, `minPrice`, `maxPrice`, `sort`

## How scraping works

Both marketplaces share the Marktplaats Group JSON search API (`/lrp/api/search`). Firecrawl fetches those endpoints, results are normalized into a unified listing model, and stored in `./data/listings.db`.

## Roadmap (v2)

- Facebook Marketplace Belgium (browser/cookie strategy)
- Scheduled scrapes and price-drop alerts
- Deploy-friendly database option (Turso/Postgres)

## Notes

This is intended as a personal deal-hunting tool. Scrape responsibly and respect marketplace terms of service.
