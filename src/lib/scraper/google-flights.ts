import { chromium, type Browser } from "playwright";
import { buildGoogleFlightsUrl, parseFlightRow } from "./selectors";

export interface ScrapedFlight {
  airline: string;
  price: number;
  currency: string;
  stops: number;
  durationMinutes: number;
  duration: string;
  times: string;
}

export interface ScrapeResult {
  flights: ScrapedFlight[];
  cheapest: ScrapedFlight | null;
  url: string;
}

export async function scrapeRoute(params: {
  origin: string;
  destination: string;
  departureDate: string;
  returnDate?: string;
  adults?: number;
  children?: number;
  tripType?: "one_way" | "round_trip";
}): Promise<ScrapeResult> {
  const url = buildGoogleFlightsUrl(params);

  let browser: Browser | null = null;
  try {
    browser = await chromium.launch({ headless: true });
    const ctx = await browser.newContext({
      locale: "es-MX",
      userAgent:
        "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    });
    const page = await ctx.newPage();

    // Block heavy resources to be gentle
    await page.route("**/*.{png,jpg,jpeg,gif,svg,woff,woff2}", (r) =>
      r.abort()
    );

    await page.goto(url, { waitUntil: "networkidle", timeout: 45000 });

    // Random delay to be respectful (2-4 seconds)
    await page.waitForTimeout(2000 + Math.random() * 2000);

    // Extract flight rows: compact <li> items that contain MXN and MEX/MAD
    const rowTexts = await page.$$eval("li", (items) =>
      items
        .filter((li) => {
          const text = li.textContent || "";
          // Only compact rows (not the expanded detail ones which are much longer)
          return (
            text.includes("MXN") &&
            (text.includes("MEX") || text.includes("MAD")) &&
            li.innerText.length < 300
          );
        })
        .map((li) => li.innerText)
    );

    const flights: ScrapedFlight[] = [];
    const seen = new Set<string>();

    for (const text of rowTexts) {
      const parsed = parseFlightRow(text);
      if (!parsed || parsed.price <= 0) continue;

      // Dedup by airline+price+duration
      const key = `${parsed.airline}-${parsed.price}-${parsed.durationMinutes}`;
      if (seen.has(key)) continue;
      seen.add(key);

      flights.push({
        airline: parsed.airline,
        price: parsed.price,
        currency: "MXN",
        stops: parsed.stops,
        durationMinutes: parsed.durationMinutes,
        duration: parsed.duration,
        times: parsed.times,
      });
    }

    // Sort by price
    flights.sort((a, b) => a.price - b.price);

    return {
      flights,
      cheapest: flights[0] ?? null,
      url,
    };
  } finally {
    if (browser) await browser.close();
  }
}
