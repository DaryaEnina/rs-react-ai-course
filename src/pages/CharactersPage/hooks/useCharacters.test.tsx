import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchCharacters } from '../../../api/charactersApi';
import type { CharactersResponse } from '../../../types/character';
import { useCharacters } from './useCharacters';

vi.mock('../../../api/charactersApi', () => ({
  fetchCharacters: vi.fn(),
  isNotFoundError: (error: unknown) => error instanceof Error && error.message.endsWith(': 404'),
}));

const mockResponse: CharactersResponse = {
  info: {
    count: 2,
    pages: 5,
    next: 'https://rickandmortyapi.com/api/character?page=2',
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
    {
      id: 2,
      name: 'Morty Smith',
      status: 'Alive',
      species: 'Human',
      image: 'morty.jpg',
    },
  ],
};

describe('useCharacters initial state', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should return loading state initially', () => {
    vi.mocked(fetchCharacters).mockReturnValue(new Promise(() => {}));

    const { result } = renderHook(() => useCharacters(1));

    expect(result.current.isLoading).toBe(true);
    expect(result.current.characters).toEqual([]);
    expect(result.current.error).toBeNull();
  });

  it('should not fetch characters when disabled', () => {
    const { result } = renderHook(() => useCharacters(1, false));

    expect(fetchCharacters).not.toHaveBeenCalled();
    expect(result.current.isLoading).toBe(false);
  });
});

describe('useCharacters data loading', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should load characters successfully', async () => {
    vi.mocked(fetchCharacters).mockResolvedValue(mockResponse);

    const { result } = renderHook(() => useCharacters(1));

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.characters).toEqual(mockResponse.results);
    expect(result.current.totalPages).toBe(5);
    expect(result.current.error).toBeNull();
    expect(fetchCharacters).toHaveBeenCalledWith(1, expect.any(AbortSignal));
  });

  it('should handle API errors', async () => {
    vi.mocked(fetchCharacters).mockRejectedValue(new Error('API error'));

    const { result } = renderHook(() => useCharacters(1));

    await waitFor(() => {
      expect(result.current.error).not.toBeNull();
    });

    expect(result.current.error).toBe('Failed to load characters. Please try again.');
    expect(result.current.characters).toEqual([]);
    expect(result.current.isLoading).toBe(false);
  });

  it('should show invalid page message for 404 errors', async () => {
    vi.mocked(fetchCharacters).mockRejectedValue(new Error('Failed to fetch characters: 404'));

    const { result } = renderHook(() => useCharacters(999));

    await waitFor(() => {
      expect(result.current.error).toBe('Page not found. Invalid page number.');
    });

    expect(result.current.isLoading).toBe(false);
  });
});

describe('useCharacters request cancellation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should abort previous request when page changes', () => {
    vi.mocked(fetchCharacters).mockReturnValue(new Promise(() => {}));

    const { rerender } = renderHook(({ page }) => useCharacters(page), {
      initialProps: { page: 1 },
    });

    const firstSignal = vi.mocked(fetchCharacters).mock.calls[0][1];

    rerender({ page: 2 });

    expect(firstSignal?.aborted).toBe(true);
    expect(fetchCharacters).toHaveBeenCalledTimes(2);
  });
});
