import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchCharacters, isNotFoundError } from './charactersApi';
import type { CharactersResponse } from '../types/character';

const mockResponse: CharactersResponse = {
  info: {
    count: 2,
    pages: 5,
    next: null,
    prev: null,
  },
  results: [
    {
      id: 1,
      name: 'Rick Sanchez',
      status: 'Alive',
      species: 'Human',
      image: 'rick.jpg',
    },
  ],
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('fetchCharacters success', () => {
  it('should fetch characters and return response data', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue(mockResponse),
    });

    vi.stubGlobal('fetch', fetchMock);

    const result = await fetchCharacters(2);

    expect(fetchMock).toHaveBeenCalledWith('https://rickandmortyapi.com/api/character?page=2', {
      signal: undefined,
    });
    expect(result).toEqual(mockResponse);
  });

  it('should pass AbortSignal to fetch', async () => {
    const controller = new AbortController();
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue(mockResponse),
    });

    vi.stubGlobal('fetch', fetchMock);

    await fetchCharacters(2, controller.signal);

    expect(fetchMock).toHaveBeenCalledWith('https://rickandmortyapi.com/api/character?page=2', {
      signal: controller.signal,
    });
  });
});

describe('fetchCharacters errors', () => {
  it('should throw an error when response is not ok', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
    });

    vi.stubGlobal('fetch', fetchMock);

    await expect(fetchCharacters(2)).rejects.toThrow('Failed to fetch characters: 500');
  });

  it('should identify a 404 error', () => {
    const error = new Error('Failed to fetch characters: 404');

    expect(isNotFoundError(error)).toBe(true);
    expect(isNotFoundError(new Error('API error'))).toBe(false);
    expect(isNotFoundError('404')).toBe(false);
  });
});
