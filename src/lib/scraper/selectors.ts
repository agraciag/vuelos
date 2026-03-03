/**
 * Google Flights CSS selectors and parsing helpers.
 * Isolated here so they're easy to update if Google changes their markup.
 */

/** Base URL template for Google Flights search */
export function buildGoogleFlightsUrl(params: {
  origin: string;
  destination: string;
  departureDate: string;
  returnDate?: string;
  adults?: number;
  children?: number;
  tripType?: "one_way" | "round_trip";
}): string {
  const {
    origin,
    destination,
    departureDate,
    returnDate,
    adults = 1,
    children = 0,
    tripType = "one_way",
  } = params;

  const type = tripType === "round_trip" ? "round trip" : "one way";
  const paxParts: string[] = [];
  if (adults > 0) paxParts.push(`${adults} adult${adults > 1 ? "s" : ""}`);
  if (children > 0) paxParts.push(`${children} child${children > 1 ? "ren" : ""}`);
  const pax = paxParts.join(" ");

  let q = `Flights to ${destination} from ${origin} on ${departureDate} ${type} ${pax}`;
  if (returnDate && tripType === "round_trip") {
    q = `Flights to ${destination} from ${origin} on ${departureDate} return ${returnDate} ${pax}`;
  }

  return `https://www.google.com/travel/flights?q=${encodeURIComponent(q)}&curr=MXN&hl=es`;
}

/** Parse a compact flight row text into structured data */
export function parseFlightRow(text: string): {
  times: string;
  airline: string;
  duration: string;
  durationMinutes: number;
  stops: number;
  price: number;
} | null {
  const lines = text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 6) return null;

  const priceMatch = text.match(/([\d.]+)\s*MXN/);
  if (!priceMatch) return null;

  const durationMatch = text.match(/(\d+)\s*h\s*(\d+)\s*min/);
  const durationHOnly = text.match(/(\d+)\s*h(?!\s*\d)/);

  let durationMinutes = 0;
  let durationStr = "";
  if (durationMatch) {
    durationMinutes =
      parseInt(durationMatch[1]) * 60 + parseInt(durationMatch[2]);
    durationStr = `${durationMatch[1]}h ${durationMatch[2]}m`;
  } else if (durationHOnly) {
    durationMinutes = parseInt(durationHOnly[1]) * 60;
    durationStr = `${durationHOnly[1]}h`;
  }

  const stopsMatch = text.match(/(\d+)\s*escala/);
  const isDirect = text.includes("Directo");
  const stops = isDirect ? 0 : stopsMatch ? parseInt(stopsMatch[1]) : -1;

  // Compact row layout: time, "–", time, airline, duration, route, stops, ...
  // The airline is on the 4th line (index 3). Skip lines that are just "–"
  const meaningful = lines.filter(
    (l) => l !== "–" && l !== "-" && !l.match(/^\d+:\d+/) && !l.includes("MEX") && !l.includes("MAD") && !l.includes("MXN") && !l.includes("CO2") && !l.includes("emisiones") && !l.match(/^\d+\s*h/) && !l.match(/^\d+\s*escala/) && l !== "Directo" && !l.match(/^\d+ min/) && !l.includes("ida y vuelta")
  );
  // Google concatenates codeshare airlines without separator (e.g. "IberiaAer Lingus")
  // Split on lowercase→uppercase boundary
  const rawAirline = meaningful[0] ?? "";
  const airline = rawAirline.replace(/([a-z])([A-Z])/g, "$1, $2");

  // Price: Google uses dot as thousands separator for MXN (e.g., 13.373)
  const rawPrice = priceMatch[1];
  const price = parseFloat(rawPrice.replace(/\./g, ""));

  return {
    times: lines[0],
    airline,
    duration: durationStr,
    durationMinutes,
    stops,
    price,
  };
}
