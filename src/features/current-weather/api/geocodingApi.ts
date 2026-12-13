export interface GeocodingLocation {
  latitude: number;
  longitude: number;
  name: string;
  country?: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isGeocodingLocation(value: unknown): value is GeocodingLocation {
  return (
    isRecord(value) &&
    typeof value.latitude === 'number' &&
    Number.isFinite(value.latitude) &&
    typeof value.longitude === 'number' &&
    Number.isFinite(value.longitude) &&
    typeof value.name === 'string' &&
    value.name.trim().length > 0 &&
    (value.country === undefined || typeof value.country === 'string')
  );
}

function parseGeocodingResponse(data: unknown): GeocodingLocation {
  if (!isRecord(data) || !Array.isArray(data.results)) {
    throw new TypeError('Invalid response from geocoding service');
  }

  const location: unknown = data.results[0];

  if (location === undefined) {
    throw new TypeError('City not found');
  }

  if (!isGeocodingLocation(location)) {
    throw new TypeError('Invalid response from geocoding service');
  }

  return location;
}

async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new TypeError('Invalid response from geocoding service', {
        cause: error,
      });
    }

    throw error;
  }
}

function createGeocodingUrl(city: string): URL {
  const url = new URL('https://geocoding-api.open-meteo.com/v1/search');

  url.search = new URLSearchParams({
    name: city,
    count: '1',
    language: 'en',
    format: 'json',
  }).toString();

  return url;
}

export async function searchLocation(
  city: string,
  signal: AbortSignal,
): Promise<GeocodingLocation> {
  const response = await fetch(createGeocodingUrl(city), { signal });

  if (!response.ok) {
    throw new TypeError('Failed to find city');
  }

  const data = await readJson(response);

  return parseGeocodingResponse(data);
}
