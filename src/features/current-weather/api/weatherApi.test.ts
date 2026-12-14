import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchCurrentWeather } from './weatherApi';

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

const geocodingData = {
  results: [
    {
      latitude: 52.52,
      longitude: 13.405,
      name: 'Berlin',
      country: 'Germany',
    },
  ],
};

const geocodingDataWithoutCountry = {
  results: [{ latitude: 52.52, longitude: 13.405, name: 'Berlin' }],
};

const metricForecastData = {
  current: { temperature_2m: 18.5, weather_code: 2 },
};

const imperialForecastData = {
  current: { temperature_2m: 65.3, weather_code: 2 },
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

describe('fetchCurrentWeather: metric units', () => {
  it('fetches weather and builds correct API requests', async () => {
    fetchMock
      .mockResolvedValueOnce(createJsonResponse(geocodingData))
      .mockResolvedValueOnce(createJsonResponse(metricForecastData));

    const result = await fetchCurrentWeather('Berlin', 'metric', signal);

    expect(result).toEqual({
      city: 'Berlin',
      country: 'Germany',
      latitude: 52.52,
      longitude: 13.405,
      temperature: 18.5,
      tempC: 18.5,
      weatherCode: 2,
    });

    expect(fetchMock).toHaveBeenCalledTimes(2);

    const [geocodingInput, geocodingInit] = fetchMock.mock.calls[0];
    const [forecastInput, forecastInit] = fetchMock.mock.calls[1];

    const geocodingUrl = new URL(String(geocodingInput));
    const forecastUrl = new URL(String(forecastInput));

    expect(geocodingUrl.origin).toBe('https://geocoding-api.open-meteo.com');
    expect(geocodingUrl.searchParams.get('name')).toBe('Berlin');
    expect(geocodingUrl.searchParams.get('count')).toBe('1');

    expect(forecastUrl.origin).toBe('https://api.open-meteo.com');
    expect(forecastUrl.searchParams.get('latitude')).toBe('52.52');
    expect(forecastUrl.searchParams.get('longitude')).toBe('13.405');
    expect(forecastUrl.searchParams.get('temperature_unit')).toBe('celsius');

    expect(geocodingInit?.signal).toBe(signal);
    expect(forecastInit?.signal).toBe(signal);
  });
});

describe('fetchCurrentWeather: imperial units', () => {
  it('fetches Fahrenheit and converts the stored temperature to Celsius', async () => {
    fetchMock
      .mockResolvedValueOnce(createJsonResponse(geocodingData))
      .mockResolvedValueOnce(createJsonResponse(imperialForecastData));

    const result = await fetchCurrentWeather('Berlin', 'imperial', signal);

    const [forecastInput] = fetchMock.mock.calls[1];
    const forecastUrl = new URL(String(forecastInput));

    expect(forecastUrl.searchParams.get('temperature_unit')).toBe('fahrenheit');
    expect(result.temperature).toBe(65.3);
    expect(result.tempC).toBeCloseTo(18.5, 1);
  });
});

describe('fetchCurrentWeather: optional geocoding data', () => {
  it('returns an empty country when country is missing', async () => {
    fetchMock
      .mockResolvedValueOnce(createJsonResponse(geocodingDataWithoutCountry))
      .mockResolvedValueOnce(createJsonResponse(metricForecastData));

    const result = await fetchCurrentWeather('Berlin', 'metric', signal);

    expect(result.country).toBe('');
  });
});

describe('fetchCurrentWeather: geocoding errors', () => {
  it('throws an error when geocoding request fails', async () => {
    fetchMock.mockResolvedValueOnce(createJsonResponse({}, 500));

    await expect(fetchCurrentWeather('Berlin', 'metric', signal)).rejects.toThrow(
      'Failed to find city',
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('throws an error when city is not found', async () => {
    fetchMock.mockResolvedValueOnce(createJsonResponse({ results: [] }));

    await expect(fetchCurrentWeather('Unknown city', 'metric', signal)).rejects.toThrow(
      'City not found',
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe('fetchCurrentWeather: forecast errors', () => {
  it('throws WeatherHttpError when forecast request fails', async () => {
    fetchMock
      .mockResolvedValueOnce(createJsonResponse(geocodingData))
      .mockResolvedValueOnce(createJsonResponse({}, 500));

    await expect(fetchCurrentWeather('Berlin', 'metric', signal)).rejects.toMatchObject({
      name: 'WeatherHttpError',
      status: 500,
    });

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});

describe('fetchCurrentWeather: network and abort errors', () => {
  it('propagates geocoding network errors', async () => {
    const networkError = new TypeError('Network error');
    fetchMock.mockRejectedValueOnce(networkError);

    await expect(fetchCurrentWeather('Berlin', 'metric', signal)).rejects.toBe(networkError);

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('wraps forecast network errors in WeatherNetworkError', async () => {
    const networkError = new TypeError('Network error');

    fetchMock
      .mockResolvedValueOnce(createJsonResponse(geocodingData))
      .mockRejectedValueOnce(networkError);

    await expect(fetchCurrentWeather('Berlin', 'metric', signal)).rejects.toMatchObject({
      name: 'WeatherNetworkError',
      cause: networkError,
    });

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('propagates abort errors', async () => {
    const abortError = new DOMException('Request aborted', 'AbortError');

    fetchMock
      .mockResolvedValueOnce(createJsonResponse(geocodingData))
      .mockRejectedValueOnce(abortError);

    await expect(fetchCurrentWeather('Berlin', 'metric', signal)).rejects.toBe(abortError);

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});

describe('fetchCurrentWeather: invalid geocoding responses', () => {
  it('rejects invalid geocoding structure', async () => {
    fetchMock.mockResolvedValueOnce(createJsonResponse({ results: null }));

    await expect(fetchCurrentWeather('Berlin', 'metric', signal)).rejects.toThrow(
      'Invalid response from geocoding service',
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('rejects invalid geocoding coordinates', async () => {
    const invalidGeocodingData = {
      results: [{ latitude: '52.52', longitude: 13.405, name: 'Berlin' }],
    };

    fetchMock.mockResolvedValueOnce(createJsonResponse(invalidGeocodingData));

    await expect(fetchCurrentWeather('Berlin', 'metric', signal)).rejects.toThrow(
      'Invalid response from geocoding service',
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('rejects invalid geocoding JSON', async () => {
    fetchMock.mockResolvedValueOnce(createInvalidJsonResponse());

    await expect(fetchCurrentWeather('Berlin', 'metric', signal)).rejects.toThrow(
      'Invalid response from geocoding service',
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe('fetchCurrentWeather: invalid forecast responses', () => {
  it('rejects missing forecast current data', async () => {
    fetchMock
      .mockResolvedValueOnce(createJsonResponse(geocodingData))
      .mockResolvedValueOnce(createJsonResponse({ current: null }));

    await expect(fetchCurrentWeather('Berlin', 'metric', signal)).rejects.toThrow(
      'Invalid response from weather service',
    );

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('rejects invalid forecast temperature', async () => {
    fetchMock.mockResolvedValueOnce(createJsonResponse(geocodingData)).mockResolvedValueOnce(
      createJsonResponse({
        current: { temperature_2m: '18.5', weather_code: 2 },
      }),
    );

    await expect(fetchCurrentWeather('Berlin', 'metric', signal)).rejects.toThrow(
      'Invalid response from weather service',
    );

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('rejects invalid forecast JSON', async () => {
    fetchMock
      .mockResolvedValueOnce(createJsonResponse(geocodingData))
      .mockResolvedValueOnce(createInvalidJsonResponse());

    await expect(fetchCurrentWeather('Berlin', 'metric', signal)).rejects.toThrow(
      'Invalid response from weather service',
    );

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
