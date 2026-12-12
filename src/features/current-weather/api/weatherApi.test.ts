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

const forecastData = {
  current: {
    temperature_2m: 18.5,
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

describe('fetchCurrentWeather: successful requests', () => {
  it('fetches current weather with metric units', async () => {
    fetchMock
      .mockResolvedValueOnce(createJsonResponse(geocodingData))
      .mockResolvedValueOnce(createJsonResponse(forecastData));

    const result = await fetchCurrentWeather('Berlin', 'metric', signal);

    expect(result).toEqual({
      city: 'Berlin',
      country: 'Germany',
      temperature: 18.5,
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

  it('uses fahrenheit for imperial units', async () => {
    fetchMock
      .mockResolvedValueOnce(createJsonResponse(geocodingData))
      .mockResolvedValueOnce(createJsonResponse(forecastData));

    await fetchCurrentWeather('Berlin', 'imperial', signal);

    const [forecastInput] = fetchMock.mock.calls[1];
    const forecastUrl = new URL(String(forecastInput));

    expect(forecastUrl.searchParams.get('temperature_unit')).toBe('fahrenheit');
  });

  it('returns an empty country when country is missing', async () => {
    const responseWithoutCountry = {
      results: [{ latitude: 52.52, longitude: 13.405, name: 'Berlin' }],
    };

    fetchMock
      .mockResolvedValueOnce(createJsonResponse(responseWithoutCountry))
      .mockResolvedValueOnce(createJsonResponse(forecastData));

    const result = await fetchCurrentWeather('Berlin', 'metric', signal);

    expect(result.country).toBe('');
  });
});

describe('fetchCurrentWeather: request errors', () => {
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

  it('throws an error when forecast request fails', async () => {
    fetchMock
      .mockResolvedValueOnce(createJsonResponse(geocodingData))
      .mockResolvedValueOnce(createJsonResponse({}, 500));

    await expect(fetchCurrentWeather('Berlin', 'metric', signal)).rejects.toThrow(
      'Failed to fetch weather',
    );

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('propagates network errors', async () => {
    const networkError = new TypeError('Network error');
    fetchMock.mockRejectedValueOnce(networkError);

    await expect(fetchCurrentWeather('Berlin', 'metric', signal)).rejects.toBe(networkError);

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('propagates abort errors', async () => {
    const abortError = new DOMException('Request aborted', 'AbortError');

    fetchMock
      .mockResolvedValueOnce(createJsonResponse(geocodingData))
      .mockRejectedValueOnce(abortError);

    await expect(fetchCurrentWeather('Berlin', 'metric', signal)).rejects.toThrow(abortError);

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});

describe('fetchCurrentWeather: invalid geocoding responses', () => {
  it('throws an error when geocoding response has invalid structure', async () => {
    fetchMock.mockResolvedValueOnce(createJsonResponse({ results: null }));

    await expect(fetchCurrentWeather('Berlin', 'metric', signal)).rejects.toThrow(
      'Invalid response from geocoding service',
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('throws an error when geocoding coordinates are invalid', async () => {
    const invalidGeocodingData = {
      results: [{ latitude: '52.52', longitude: 13.405, name: 'Berlin' }],
    };

    fetchMock.mockResolvedValueOnce(createJsonResponse(invalidGeocodingData));

    await expect(fetchCurrentWeather('Berlin', 'metric', signal)).rejects.toThrow(
      'Invalid response from geocoding service',
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('throws an error when geocoding response contains invalid JSON', async () => {
    fetchMock.mockResolvedValueOnce(createInvalidJsonResponse());

    await expect(fetchCurrentWeather('Berlin', 'metric', signal)).rejects.toThrow(
      'Invalid response from geocoding service',
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe('fetchCurrentWeather: invalid forecast responses', () => {
  it('throws an error when forecast current data is missing', async () => {
    fetchMock
      .mockResolvedValueOnce(createJsonResponse(geocodingData))
      .mockResolvedValueOnce(createJsonResponse({ current: null }));

    await expect(fetchCurrentWeather('Berlin', 'metric', signal)).rejects.toThrow(
      'Invalid response from weather service',
    );

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('throws an error when forecast temperature is invalid', async () => {
    const invalidForecastData = {
      current: { temperature_2m: '18.5', weather_code: 2 },
    };

    fetchMock
      .mockResolvedValueOnce(createJsonResponse(geocodingData))
      .mockResolvedValueOnce(createJsonResponse(invalidForecastData));

    await expect(fetchCurrentWeather('Berlin', 'metric', signal)).rejects.toThrow(
      'Invalid response from weather service',
    );

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('throws an error when forecast response contains invalid JSON', async () => {
    fetchMock
      .mockResolvedValueOnce(createJsonResponse(geocodingData))
      .mockResolvedValueOnce(createInvalidJsonResponse());

    await expect(fetchCurrentWeather('Berlin', 'metric', signal)).rejects.toThrow(
      'Invalid response from weather service',
    );

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
