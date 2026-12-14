import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { searchLocation } from './geocodingApi';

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

const signal = new AbortController().signal;
const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

describe('searchLocation: successful requests', () => {
  it('finds a location by city name', async () => {
    fetchMock.mockResolvedValueOnce(createJsonResponse(geocodingData));

    const result = await searchLocation('Berlin', signal);

    expect(result).toEqual({
      latitude: 52.52,
      longitude: 13.405,
      name: 'Berlin',
      country: 'Germany',
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [input, init] = fetchMock.mock.calls[0];
    const url = new URL(String(input));

    expect(url.origin).toBe('https://geocoding-api.open-meteo.com');
    expect(url.pathname).toBe('/v1/search');
    expect(url.searchParams.get('name')).toBe('Berlin');
    expect(url.searchParams.get('count')).toBe('1');
    expect(url.searchParams.get('language')).toBe('en');
    expect(url.searchParams.get('format')).toBe('json');
    expect(init?.signal).toBe(signal);
  });
});

describe('searchLocation: optional fields', () => {
  it('returns a location without country', async () => {
    const responseWithoutCountry = {
      results: [
        {
          latitude: 52.52,
          longitude: 13.405,
          name: 'Berlin',
        },
      ],
    };

    fetchMock.mockResolvedValueOnce(createJsonResponse(responseWithoutCountry));

    const result = await searchLocation('Berlin', signal);

    expect(result).toEqual({
      latitude: 52.52,
      longitude: 13.405,
      name: 'Berlin',
    });
    expect(result.country).toBeUndefined();
  });
});

describe('searchLocation: request errors', () => {
  it('throws an error when geocoding request fails', async () => {
    fetchMock.mockResolvedValueOnce(createJsonResponse({}, 500));

    await expect(searchLocation('Berlin', signal)).rejects.toThrow('Failed to find city');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('throws an error when city is not found', async () => {
    fetchMock.mockResolvedValueOnce(createJsonResponse({ results: [] }));

    await expect(searchLocation('Unknown city', signal)).rejects.toThrow('City not found');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('propagates network errors', async () => {
    const networkError = new TypeError('Network error');

    fetchMock.mockRejectedValueOnce(networkError);

    await expect(searchLocation('Berlin', signal)).rejects.toBe(networkError);
  });

  it('propagates abort errors', async () => {
    const abortError = new DOMException('Request aborted', 'AbortError');

    fetchMock.mockRejectedValueOnce(abortError);

    await expect(searchLocation('Berlin', signal)).rejects.toThrow(abortError);
  });
});

describe('searchLocation: invalid response structure', () => {
  it('throws an error when response has invalid structure', async () => {
    fetchMock.mockResolvedValueOnce(createJsonResponse({ results: null }));

    await expect(searchLocation('Berlin', signal)).rejects.toThrow(
      'Invalid response from geocoding service',
    );
  });

  it('throws an error when response contains invalid JSON', async () => {
    fetchMock.mockResolvedValueOnce(createInvalidJsonResponse());

    await expect(searchLocation('Berlin', signal)).rejects.toThrow(
      'Invalid response from geocoding service',
    );
  });
});

describe('searchLocation: invalid location data', () => {
  it('throws an error when coordinates are invalid', async () => {
    const invalidData = {
      results: [
        {
          latitude: '52.52',
          longitude: 13.405,
          name: 'Berlin',
        },
      ],
    };

    fetchMock.mockResolvedValueOnce(createJsonResponse(invalidData));

    await expect(searchLocation('Berlin', signal)).rejects.toThrow(
      'Invalid response from geocoding service',
    );
  });

  it('throws an error when location name is empty', async () => {
    const invalidData = {
      results: [
        {
          latitude: 52.52,
          longitude: 13.405,
          name: '  ',
        },
      ],
    };

    fetchMock.mockResolvedValueOnce(createJsonResponse(invalidData));

    await expect(searchLocation('Berlin', signal)).rejects.toThrow(
      'Invalid response from geocoding service',
    );
  });
});
