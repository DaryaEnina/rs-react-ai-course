import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchCharacter, fetchCharacters, isNotFoundError } from './charactersApi';
import type { Character, CharactersResponse } from '../types/character';

const mockCharacter: Character = {
  id: 1,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  image: 'rick.jpg',
};

const mockResponse: CharactersResponse = {
  info: {
    count: 2,
    pages: 5,
    next: null,
    prev: null,
  },
  results: [mockCharacter],
};

const mockFetchSuccess = (data: unknown) => {
  const fetchMock = vi.fn().mockResolvedValue({
    ok: true,
    json: vi.fn().mockResolvedValue(data),
  });

  vi.stubGlobal('fetch', fetchMock);

  return fetchMock;
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('fetchCharacters success', () => {
  it('should fetch characters and return response data', async () => {
    const fetchMock = mockFetchSuccess(mockResponse);

    const result = await fetchCharacters(2);

    expect(fetchMock).toHaveBeenCalledWith('https://rickandmortyapi.com/api/character?page=2', {
      signal: undefined,
    });
    expect(result).toEqual(mockResponse);
  });

  it('should pass search query as API name parameter', async () => {
    const fetchMock = mockFetchSuccess(mockResponse);

    await fetchCharacters(2, 'rick');

    expect(fetchMock).toHaveBeenCalledWith(
      'https://rickandmortyapi.com/api/character?page=2&name=rick',
      { signal: undefined },
    );
  });

  it('should trim search query before sending request', async () => {
    const fetchMock = mockFetchSuccess(mockResponse);

    await fetchCharacters(1, '  rick  ');

    expect(fetchMock).toHaveBeenCalledWith(
      'https://rickandmortyapi.com/api/character?page=1&name=rick',
      { signal: undefined },
    );
  });

  it('should pass AbortSignal to fetch', async () => {
    const controller = new AbortController();
    const fetchMock = mockFetchSuccess(mockResponse);

    await fetchCharacters(2, '', controller.signal);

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

describe('fetchCharacter success', () => {
  it('should fetch character and return response data', async () => {
    const fetchMock = mockFetchSuccess(mockCharacter);

    const result = await fetchCharacter(1);

    expect(fetchMock).toHaveBeenCalledWith('https://rickandmortyapi.com/api/character/1', {
      signal: undefined,
    });
    expect(result).toEqual(mockCharacter);
  });

  it('should pass AbortSignal to fetch', async () => {
    const controller = new AbortController();
    const fetchMock = mockFetchSuccess(mockCharacter);

    await fetchCharacter(1, controller.signal);

    expect(fetchMock).toHaveBeenCalledWith('https://rickandmortyapi.com/api/character/1', {
      signal: controller.signal,
    });
  });
});

describe('fetchCharacter errors', () => {
  it('should throw an error when response is not ok', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 404,
    });

    vi.stubGlobal('fetch', fetchMock);

    await expect(fetchCharacter(999)).rejects.toThrow('Failed to fetch character: 404');
  });
});
