import type { Units } from '../../../shared/types/units';

export interface WeatherData {
  city: string;
  country: string;
  temperature: number;
  weatherCode: number;
}

interface GeocodingLocation {
  latitude: number;
  longitude: number;
  name: string;
  country?: string;
}

interface ForecastResponse {
  current: {
    temperature_2m: number;
    weather_code: number;
  };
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
    throw new Error('Invalid response from geocoding service');
  }

  const location: unknown = data.results[0];

  if (location === undefined) {
    throw new Error('City not found');
  }

  if (!isGeocodingLocation(location)) {
    throw new Error('Invalid response from geocoding service');
  }

  return location;
}

function parseForecastResponse(data: unknown): ForecastResponse {
  if (!isRecord(data) || !isRecord(data.current)) {
    throw new Error('Invalid response from weather service');
  }

  const { temperature_2m, weather_code } = data.current;

  if (
    typeof temperature_2m !== 'number' ||
    !Number.isFinite(temperature_2m) ||
    typeof weather_code !== 'number' ||
    !Number.isInteger(weather_code)
  ) {
    throw new Error('Invalid response from weather service');
  }

  return {
    current: {
      temperature_2m,
      weather_code,
    },
  };
}

async function readJson(response: Response, errorMessage: string): Promise<unknown> {
  try {
    return await response.json();
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new TypeError(errorMessage, { cause: error });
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

function createForecastUrl(location: GeocodingLocation, units: Units): URL {
  const url = new URL('https://api.open-meteo.com/v1/forecast');

  url.search = new URLSearchParams({
    latitude: String(location.latitude),
    longitude: String(location.longitude),
    current: 'temperature_2m,weather_code',
    temperature_unit: units === 'metric' ? 'celsius' : 'fahrenheit',
  }).toString();

  return url;
}

export async function fetchCurrentWeather(
  city: string,
  units: Units,
  signal: AbortSignal,
): Promise<WeatherData> {
  const geocodingResponse = await fetch(createGeocodingUrl(city), { signal });

  if (!geocodingResponse.ok) {
    throw new Error('Failed to find city');
  }

  const geocodingData = await readJson(
    geocodingResponse,
    'Invalid response from geocoding service',
  );
  const location = parseGeocodingResponse(geocodingData);

  const forecastResponse = await fetch(createForecastUrl(location, units), {
    signal,
  });

  if (!forecastResponse.ok) {
    throw new Error('Failed to fetch weather');
  }

  const forecastData = await readJson(forecastResponse, 'Invalid response from weather service');
  const forecast = parseForecastResponse(forecastData);

  return {
    city: location.name,
    country: location.country ?? '',
    temperature: forecast.current.temperature_2m,
    weatherCode: forecast.current.weather_code,
  };
}
