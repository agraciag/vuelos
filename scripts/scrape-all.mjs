/**
 * Scrape all 5 routes and insert into DB directly.
 * Run with: node scripts/scrape-all.mjs
 */
import Database from 'better-sqlite3';
import { chromium } from 'playwright';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, '..', 'vuelos.db');

const sqlite = new Database(DB_PATH);
sqlite.pragma('journal_mode = WAL');
sqlite.pragma('foreign_keys = ON');

// Get all routes
const routes = sqlite.prepare('SELECT * FROM routes').all();
console.log(`Found ${routes.length} routes to scrape\n`);

function buildUrl(route) {
  const type = route.trip_type === 'round_trip' ? 'round trip' : 'one way';
  const paxParts = [];
  if (route.adults > 0) paxParts.push(`${route.adults} adult${route.adults > 1 ? 's' : ''}`);
  if (route.children > 0) paxParts.push(`${route.children} child${route.children > 1 ? 'ren' : ''}`);
  const pax = paxParts.join(' ');

  const depDate = midDate(route.departure_date_from, route.departure_date_to);
  const retDate = route.return_date_from && route.return_date_to
    ? midDate(route.return_date_from, route.return_date_to)
    : null;

  let q;
  if (retDate) {
    q = `Flights to ${route.destination} from ${route.origin} on ${depDate} return ${retDate} ${pax}`;
  } else {
    q = `Flights to ${route.destination} from ${route.origin} on ${depDate} ${type} ${pax}`;
  }

  return {
    url: `https://www.google.com/travel/flights?q=${encodeURIComponent(q)}&curr=MXN&hl=es`,
    depDate,
    retDate,
  };
}

function midDate(from, to) {
  const f = new Date(from).getTime();
  const t = new Date(to).getTime();
  return new Date((f + t) / 2).toISOString().split('T')[0];
}

function parseFlightRow(text) {
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  if (lines.length < 6) return null;

  const priceMatch = text.match(/([\d.]+)\s*MXN/);
  if (!priceMatch) return null;

  const durationMatch = text.match(/(\d+)\s*h\s*(\d+)\s*min/);
  const durationHOnly = text.match(/(\d+)\s*h(?!\s*\d)/);

  let durationMinutes = 0;
  if (durationMatch) {
    durationMinutes = parseInt(durationMatch[1]) * 60 + parseInt(durationMatch[2]);
  } else if (durationHOnly) {
    durationMinutes = parseInt(durationHOnly[1]) * 60;
  }

  const stopsMatch = text.match(/(\d+)\s*escala/);
  const isDirect = text.includes('Directo');
  const stops = isDirect ? 0 : stopsMatch ? parseInt(stopsMatch[1]) : -1;

  const rawPrice = priceMatch[1];
  const price = parseFloat(rawPrice.replace(/\./g, ''));

  // Airline: filter out non-airline lines, then fix concatenated names
  const meaningful = lines.filter(
    l => l !== '–' && l !== '-' && !l.match(/^\d+:\d+/) && !l.includes('MEX') && !l.includes('MAD')
      && !l.includes('MXN') && !l.includes('CO2') && !l.includes('emisiones') && !l.match(/^\d+\s*h/)
      && !l.match(/^\d+\s*escala/) && l !== 'Directo' && !l.match(/^\d+ min/) && !l.includes('ida y vuelta')
  );
  const airline = (meaningful[0] || '').replace(/([a-z])([A-Z])/g, '$1, $2');

  return {
    times: lines[0],
    airline,
    durationMinutes,
    stops,
    price,
  };
}

const insertStmt = sqlite.prepare(`
  INSERT INTO price_snapshots (route_id, source, price, currency, airline, stops, duration_minutes, departure_date, return_date, captured_at)
  VALUES (?, 'google_flights', ?, 'MXN', ?, ?, ?, ?, ?, ?)
`);

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({
  locale: 'es-MX',
  userAgent: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
});

for (const route of routes) {
  const { url, depDate, retDate } = buildUrl(route);
  console.log(`[${route.id}] ${route.label}`);
  console.log(`  URL: ${url.substring(0, 80)}...`);

  const page = await ctx.newPage();
  await page.route('**/*.{png,jpg,jpeg,gif,svg,woff,woff2}', r => r.abort());

  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: 45000 });
    await page.waitForTimeout(3000 + Math.random() * 2000);

    const rowTexts = await page.$$eval('li', items =>
      items
        .filter(li => {
          const text = li.textContent || '';
          return text.includes('MXN') && li.innerText.length < 300 && li.innerText.length > 30;
        })
        .map(li => li.innerText)
    );

    const flights = [];
    const seen = new Set();
    for (const text of rowTexts) {
      const parsed = parseFlightRow(text);
      if (!parsed || parsed.price <= 0) continue;
      const key = `${parsed.airline}-${parsed.price}-${parsed.durationMinutes}`;
      if (seen.has(key)) continue;
      seen.add(key);
      flights.push(parsed);
    }

    flights.sort((a, b) => a.price - b.price);
    console.log(`  Found ${flights.length} flights`);

    if (flights.length > 0) {
      // Store top 3 cheapest
      const toStore = flights.slice(0, 3);
      const now = new Date().toISOString();
      for (const f of toStore) {
        insertStmt.run(
          route.id,
          f.price,
          f.airline || null,
          f.stops >= 0 ? f.stops : null,
          f.durationMinutes || null,
          depDate,
          retDate,
          now
        );
        console.log(`  Stored: $${f.price.toLocaleString()} MXN — ${f.airline} (${f.stops} stops, ${f.durationMinutes}min)`);
      }
    } else {
      console.log('  No flights found');
    }
  } catch (err) {
    console.log(`  Error: ${err.message}`);
  } finally {
    await page.close();
  }

  // Respectful delay between routes
  if (route !== routes[routes.length - 1]) {
    const delay = 4000 + Math.random() * 3000;
    console.log(`  Waiting ${(delay / 1000).toFixed(1)}s...\n`);
    await new Promise(r => setTimeout(r, delay));
  }
}

await browser.close();
sqlite.close();
console.log('\nDone!');
