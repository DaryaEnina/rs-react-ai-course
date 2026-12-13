import type { Units } from '../../../shared/types/units';

export interface ForecastData {
  temperature: number;
  tempC: number;
  weatherCode: number;
}

interface ForecastResponse {
  current: {
    temperature_2m: number;
    weather_code: number;
  };
}

export class WeatherNetworkError extends Error {
  constructor(cause: unknown) {
    super('Unable to connect to weather service', { cause });
    this.name = 'WeatherNetworkError';
  }
}

export class WeatherResponseError extends Error {
  constructor(cause?: unknown) {
    super('Invalid response from weather service', { cause });
    this.name = 'WeatherResponseError';
  }
}

export class WeatherHttpError extends Error {
  readonly status: number;

  constructor(status: number) {
    super(`Weather service returned HTTP ${status}`);
    this.name = 'WeatherHttpError';
    this.status = status;
  }
}

function isAbortError(error: unknown): boolean {
  return (
    typeof error === 'object' && error !== null && 'name' in error && error.name === 'AbortError'
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function parseForecastResponse(data: unknown): ForecastResponse {
  if (!isRecord(data) || !isRecord(data.current)) {
    throw new WeatherResponseError();
  }

  const { temperature_2m, weather_code } = data.current;

  if (
    typeof temperature_2m !== 'number' ||
    !Number.isFinite(temperature_2m) ||
    typeof weather_code !== 'number' ||
    !Number.isInteger(weather_code)
  ) {
    throw new WeatherResponseError();
  }

  return {
    current: {
      temperature_2m,
      weather_code,
    },
  };
}

async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new WeatherResponseError(error);
    }

    throw error;
  }
}

function createForecastUrl(latitude: number, longitude: number, units: Units): URL {
  const url = new URL('https://api.open-meteo.com/v1/forecast');

  url.search = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: 'temperature_2m,weather_code',
    temperature_unit: units === 'metric' ? 'celsius' : 'fahrenheit',
  }).toString();

  return url;
}

export async function fetchWeatherByCoordinates(
  latitude: number,
  longitude: number,
  units: Units,
  signal: AbortSignal,
): Promise<ForecastData> {
  let response: Response;

  try {
    response = await fetch(createForecastUrl(latitude, longitude, units), { signal });
  } catch (error) {
    if (signal.aborted || isAbortError(error)) {
      throw error;
    }

    throw new WeatherNetworkError(error);
  }

  if (!response.ok) {
    throw new WeatherHttpError(response.status);
  }

  const data = await readJson(response);
  const forecast = parseForecastResponse(data);

  const temperature = forecast.current.temperature_2m;
  const tempC = units === 'metric' ? temperature : ((temperature - 32) * 5) / 9;

  return {
    temperature,
    tempC,
    weatherCode: forecast.current.weather_code,
  };
}
