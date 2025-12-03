#!/usr/bin/env node

// scrape-og.js
// Usage: node scrape-og.js <url1> <url2> ...
// Prints JSON array of Open Graph metadata for each URL.

import * as cheerio from 'cheerio';

/**
 * Fetch HTML for a URL (follow redirects).
 */
async function fetchHtml(url) {
  const res = await fetch(url, {
    redirect: 'follow'
  });

  if (!res.ok) {
    throw new Error(`HTTP ${res.status} ${res.statusText}`);
  }

  return await res.text();
}

/**
 * Extract OG + Twitter + basic meta from an HTML string.
 */
function extractMetadata(html, url) {
  const $ = cheerio.load(html);

  const metaMap = {};

  $('meta').each((_, el) => {
    const $el = $(el);
    const property = $el.attr('property');
    const name = $el.attr('name');
    const content = $el.attr('content');

    if (!content) return;

    const key = property || name;
    if (!key) return;

    if (key.startsWith('og:') || key.startsWith('twitter:')) {
      metaMap[key] = content;
    }
  });

  // Basic fallbacks
  const fallbackTitle = $('title').first().text().trim() || null;
  const fallbackDescription =
    $('meta[name="description"]').attr('content') || null;

  const title = metaMap['og:title'] || fallbackTitle;
  const description = metaMap['og:description'] || fallbackDescription || null;
  const image =
    metaMap['og:image'] ||
    metaMap['twitter:image'] ||
    metaMap['twitter:image:src'] ||
    null;

  const siteName = metaMap['og:site_name'] || null;
  const type = metaMap['og:type'] || null;

  return {
    url,
    title,
    description,
    image,
    siteName,
    type,
    raw: metaMap
  };
}

/**
 * Scrape a single URL for metadata.
 */
async function scrapeUrl(url) {
  try {
    const html = await fetchHtml(url);
    return extractMetadata(html, url);
  } catch (err) {
    return {
      url,
      error: err.message || String(err)
    };
  }
}

/**
 * Entry point: read URLs from CLI args.
 */
async function main() {
  const urls = process.argv.slice(2);

  if (urls.length === 0) {
    console.error('Usage: node scrape-og.js <url1> <url2> ...');
    process.exit(1);
  }

  const results = [];

  for (const url of urls) {
    console.error(`Scraping ${url} ...`);
    const data = await scrapeUrl(url);
    results.push(data);
  }

  // Pretty-print JSON to stdout
  console.log(JSON.stringify(results, null, 2));
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
