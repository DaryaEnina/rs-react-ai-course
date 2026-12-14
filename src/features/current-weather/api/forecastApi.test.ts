import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchWeatherByCoordinates } from './forecastApi';

function createJsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function createInvalidJsonResponse(): Response {
  return new Response('{ invalid json', {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}

const metricForecastData = {
  current: {
    temperature_2m: 18.5,
    weather_code: 2,
  },
};

const imperialForecastData = {
  current: {
    temperature_2m: 65.3,
    weather_code: 2,
  },
};

const signal = new AbortController().signal;
const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

describe('fetchWeatherByCoordinates: successful requests', () => {
  it('fetches weather using coordinates and metric units', async () => {
    fetchMock.mockResolvedValueOnce(createJsonResponse(metricForecastData));

    const result = await fetchWeatherByCoordinates(52.52, 13.405, 'metric', signal);

    expect(result).toEqual({
      temperature: 18.5,
      tempC: 18.5,
      weatherCode: 2,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [input, init] = fetchMock.mock.calls[0];
    const url = new URL(String(input));

    expect(url.origin).toBe('https://api.open-meteo.com');
    expect(url.pathname).toBe('/v1/forecast');
    expect(url.searchParams.get('latitude')).toBe('52.52');
    expect(url.searchParams.get('longitude')).toBe('13.405');
    expect(url.searchParams.get('current')).toBe('temperature_2m,weather_code');
    expect(url.searchParams.get('temperature_unit')).toBe('celsius');

    expect(init?.signal).toBe(signal);
  });

  it('fetches Fahrenheit temperature and converts it to Celsius', async () => {
    fetchMock.mockResolvedValueOnce(createJsonResponse(imperialForecastData));

    const result = await fetchWeatherByCoordinates(52.52, 13.405, 'imperial', signal);

    const [input] = fetchMock.mock.calls[0];
    const url = new URL(String(input));

    expect(url.searchParams.get('temperature_unit')).toBe('fahrenheit');
    expect(result.temperature).toBe(65.3);
    expect(result.tempC).toBeCloseTo(18.5, 1);
    expect(result.weatherCode).toBe(2);
  });
});

describe('fetchWeatherByCoordinates: request errors', () => {
  it('throws WeatherHttpError when forecast request fails', async () => {
    fetchMock.mockResolvedValueOnce(createJsonResponse({}, 500));

    await expect(fetchWeatherByCoordinates(52.52, 13.405, 'metric', signal)).rejects.toMatchObject({
      name: 'WeatherHttpError',
      status: 500,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('wraps network errors in WeatherNetworkError', async () => {
    const networkError = new TypeError('Network error');

    fetchMock.mockRejectedValueOnce(networkError);

    await expect(fetchWeatherByCoordinates(52.52, 13.405, 'metric', signal)).rejects.toMatchObject({
      name: 'WeatherNetworkError',
      cause: networkError,
    });
  });

  it('propagates abort errors', async () => {
    const abortError = new DOMException('Request aborted', 'AbortError');

    fetchMock.mockRejectedValueOnce(abortError);

    await expect(fetchWeatherByCoordinates(52.52, 13.405, 'metric', signal)).rejects.toBe(
      abortError,
    );
  });
});

describe('fetchWeatherByCoordinates: invalid responses', () => {
  it('throws an error when current weather data is missing', async () => {
    fetchMock.mockResolvedValueOnce(createJsonResponse({ current: null }));

    await expect(fetchWeatherByCoordinates(52.52, 13.405, 'metric', signal)).rejects.toThrow(
      'Invalid response from weather service',
    );
  });

  it('throws an error when temperature is invalid', async () => {
    const invalidData = {
      current: {
        temperature_2m: '18.5',
        weather_code: 2,
      },
    };

    fetchMock.mockResolvedValueOnce(createJsonResponse(invalidData));

    await expect(fetchWeatherByCoordinates(52.52, 13.405, 'metric', signal)).rejects.toThrow(
      'Invalid response from weather service',
    );
  });

  it('throws an error when weather code is invalid', async () => {
    const invalidData = {
      current: {
        temperature_2m: 18.5,
        weather_code: 2.5,
      },
    };

    fetchMock.mockResolvedValueOnce(createJsonResponse(invalidData));

    await expect(fetchWeatherByCoordinates(52.52, 13.405, 'metric', signal)).rejects.toThrow(
      'Invalid response from weather service',
    );
  });

  it('throws an error when response contains invalid JSON', async () => {
    fetchMock.mockResolvedValueOnce(createInvalidJsonResponse());

    await expect(fetchWeatherByCoordinates(52.52, 13.405, 'metric', signal)).rejects.toThrow(
      'Invalid response from weather service',
    );
  });
});
