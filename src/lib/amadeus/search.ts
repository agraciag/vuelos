import { amadeusGet } from "./client";
import type { FlightOffer, FlightSearchParams } from "./types";

interface FlightOffersResponse {
  data: FlightOffer[];
}

export async function searchFlights(
  params: FlightSearchParams
): Promise<FlightOffer[]> {
  const queryParams: Record<string, string> = {
    originLocationCode: params.originLocationCode,
    destinationLocationCode: params.destinationLocationCode,
    departureDate: params.departureDate,
    adults: String(params.adults),
    currencyCode: params.currencyCode ?? "MXN",
    max: String(params.max ?? 5),
  };

  if (params.returnDate) queryParams.returnDate = params.returnDate;
  if (params.children) queryParams.children = String(params.children);
  if (params.infants) queryParams.infants = String(params.infants);
  if (params.travelClass) queryParams.travelClass = params.travelClass;
  if (params.nonStop) queryParams.nonStop = "true";

  const response = await amadeusGet<FlightOffersResponse>(
    "/v2/shopping/flight-offers",
    queryParams
  );

  return response.data;
}

/** Convert ISO 8601 duration (PT11H30M) to minutes */
export function parseDuration(iso: string): number {
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?/);
  if (!match) return 0;
  return (parseInt(match[1] ?? "0") * 60) + parseInt(match[2] ?? "0");
}
