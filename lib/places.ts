import type { LeadInput } from "./types";

/**
 * Cliente da Google Places API (New) — fonte oficial de dados.
 * NÃO faz scraping do Google Maps: tudo passa pela API oficial.
 *
 * Docs: https://developers.google.com/maps/documentation/places/web-service
 */

const PLACES_BASE = "https://places.googleapis.com/v1";

const BASIC_FIELD_MASK = [
  "places.id",
  "places.displayName",
  "places.formattedAddress",
  "places.internationalPhoneNumber",
  "places.websiteUri",
  "places.rating",
  "places.userRatingCount",
  "places.googleMapsUri",
  "nextPageToken",
].join(",");

const DETAILS_FIELD_MASK = [
  "id",
  "displayName",
  "formattedAddress",
  "internationalPhoneNumber",
  "websiteUri",
  "rating",
  "userRatingCount",
  "googleMapsUri",
].join(",");

interface PlacesApiPlace {
  id: string;
  displayName?: { text: string };
  formattedAddress?: string;
  internationalPhoneNumber?: string;
  websiteUri?: string;
  rating?: number;
  userRatingCount?: number;
  googleMapsUri?: string;
}

interface TextSearchResponse {
  places?: PlacesApiPlace[];
  nextPageToken?: string;
}

function placesHeaders(apiKey: string, fieldMask: string) {
  return {
    "Content-Type": "application/json",
    "X-Goog-Api-Key": apiKey,
    "X-Goog-FieldMask": fieldMask,
  };
}

function toLeadInput(place: PlacesApiPlace, city: string): LeadInput {
  return {
    place_id: place.id,
    name: place.displayName?.text ?? "Sem nome",
    phone: place.internationalPhoneNumber ?? null,
    city,
    website: place.websiteUri ?? null,
    url: place.googleMapsUri ?? null,
    rating: place.rating ?? null,
    user_ratings_total: place.userRatingCount ?? null,
    email: null,
    instagram: null,
    linkedin: null,
  };
}

/** Uma página de Text Search (até 20 lugares). */
export async function textSearchPlaces(
  query: string,
  apiKey: string,
  pageToken?: string
): Promise<{ places: PlacesApiPlace[]; nextPageToken?: string }> {
  const res = await fetch(`${PLACES_BASE}/places:searchText`, {
    method: "POST",
    headers: placesHeaders(apiKey, BASIC_FIELD_MASK),
    body: JSON.stringify({
      textQuery: query,
      pageSize: 20,
      ...(pageToken ? { pageToken } : {}),
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Places Text Search falhou (${res.status}): ${body}`);
  }

  const data = (await res.json()) as TextSearchResponse;
  return { places: data.places ?? [], nextPageToken: data.nextPageToken };
}

/** Detalhes de um lugar (telefone, site, avaliação). */
export async function getPlaceDetails(
  placeId: string,
  apiKey: string
): Promise<PlacesApiPlace> {
  const res = await fetch(`${PLACES_BASE}/places/${placeId}`, {
    method: "GET",
    headers: placesHeaders(apiKey, DETAILS_FIELD_MASK),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Place Details falhou (${res.status}): ${body}`);
  }

  return (await res.json()) as PlacesApiPlace;
}

/**
 * Busca completa: pagina o Text Search até atingir maxResults (máx. 60,
 * ou seja, 3 páginas) e depois busca os detalhes de cada lugar.
 * Retorna leads normalizados, sem duplicar place_id.
 */
export async function searchAllPlaces(
  niche: string,
  city: string,
  apiKey: string,
  maxResults = 20
): Promise<LeadInput[]> {
  const query = `${niche} em ${city}`;
  const limit = Math.max(1, Math.min(maxResults, 60));

  const basics: PlacesApiPlace[] = [];
  let pageToken: string | undefined;
  do {
    const page = await textSearchPlaces(query, apiKey, pageToken);
    basics.push(...page.places);
    pageToken = page.nextPageToken;
    // A API exige um pequeno intervalo antes de usar o nextPageToken.
    if (pageToken && basics.length < limit) {
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  } while (pageToken && basics.length < limit);

  const sliced = basics.slice(0, limit);

  // Detalhes em lotes de 5 para não estourar a cota de uma vez.
  const leads: LeadInput[] = [];
  for (let i = 0; i < sliced.length; i += 5) {
    const chunk = sliced.slice(i, i + 5);
    const detailed = await Promise.all(
      chunk.map(async (place) => {
        try {
          const full = await getPlaceDetails(place.id, apiKey);
          return toLeadInput({ ...place, ...full }, city);
        } catch {
          // Se o detalhe falhar, guarda o básico em vez de perder o lead.
          return toLeadInput(place, city);
        }
      })
    );
    leads.push(...detailed);
  }

  // Dedup por place_id, preservando o primeiro.
  const seen = new Set<string>();
  return leads.filter((lead) => {
    if (seen.has(lead.place_id)) return false;
    seen.add(lead.place_id);
    return true;
  });
}

export function isPlacesConfigured(): boolean {
  const key = process.env.GOOGLE_PLACES_API_KEY || "";
  return key.length > 0 && !key.includes("SUA-CHAVE");
}
