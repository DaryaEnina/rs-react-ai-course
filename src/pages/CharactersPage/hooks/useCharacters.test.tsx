import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchCharacters, isNotFoundError } from '../../../api/charactersApi';
import type { CharactersResponse } from '../../../types/character';
import { useCharacters } from './useCharacters';

vi.mock('../../../api/charactersApi', () => ({
  fetchCharacters: vi.fn(),
  isNotFoundError: vi.fn(
    (error: unknown) => error instanceof Error && error.message.endsWith(': 404'),
  ),
}));

const mockResponse: CharactersResponse = {
  info: {
    count: 2,
    pages: 1,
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
    {
      id: 2,
      name: 'Morty Smith',
      status: 'Alive',
      species: 'Human',
      image: 'morty.jpg',
    },
  ],
};

const mockPendingRequest = () => vi.mocked(fetchCharacters).mockReturnValue(new Promise(() => {}));

const expectDefaultRequest = () => {
  expect(fetchCharacters).toHaveBeenCalledWith(1, '', expect.any(AbortSignal));
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(isNotFoundError).mockImplementation(
    (error) => error instanceof Error && error.message.endsWith(': 404'),
  );
});

describe('useCharacters initial state', () => {
  it('should return loading state initially', () => {
    mockPendingRequest();

    const { result } = renderHook(() => useCharacters(1));

    expect(result.current.isLoading).toBe(true);
    expect(result.current.characters).toEqual([]);
    expect(result.current.error).toBeNull();
  });

  it('should not fetch characters when disabled', () => {
    const { result } = renderHook(() => useCharacters(1, '', false));

    expect(result.current.isLoading).toBe(false);
    expect(fetchCharacters).not.toHaveBeenCalled();
  });
});

describe('useCharacters successful loading', () => {
  it('should load characters', async () => {
    vi.mocked(fetchCharacters).mockResolvedValue(mockResponse);

    const { result } = renderHook(() => useCharacters(1));

    await waitFor(() => {
      expect(result.current.characters).toEqual(mockResponse.results);
    });

    expectDefaultRequest();
    expect(result.current.totalPages).toBe(1);
    expect(result.current.isLoading).toBe(false);
  });

  it('should pass search query to fetchCharacters', async () => {
    vi.mocked(fetchCharacters).mockResolvedValue(mockResponse);

    renderHook(() => useCharacters(1, 'rick'));

    await waitFor(() => {
      expect(fetchCharacters).toHaveBeenCalledWith(1, 'rick', expect.any(AbortSignal));
    });
  });
});

describe('useCharacters API error handling', () => {
  it('should show a general error message', async () => {
    vi.mocked(fetchCharacters).mockRejectedValue(new Error('Network error'));

    const { result } = renderHook(() => useCharacters(1));

    await waitFor(() => {
      expect(result.current.error).toBe('Failed to load characters. Please try again.');
    });
  });

  it('should show invalid page message for 404 without search', async () => {
    vi.mocked(fetchCharacters).mockRejectedValue(new Error('Failed to fetch characters: 404'));

    const { result } = renderHook(() => useCharacters(999));

    await waitFor(() => {
      expect(result.current.error).toBe('Page not found. Invalid page number.');
    });
  });

  it('should show no results message for 404 with search', async () => {
    vi.mocked(fetchCharacters).mockRejectedValue(new Error('Failed to fetch characters: 404'));

    const { result } = renderHook(() => useCharacters(1, 'unknown'));

    await waitFor(() => {
      expect(result.current.error).toBe('No characters found.');
    });
  });
});

describe('useCharacters page change cancellation', () => {
  it('should abort previous request when page changes', () => {
    mockPendingRequest();

    const { rerender } = renderHook(({ page }) => useCharacters(page), {
      initialProps: { page: 1 },
    });

    const previousSignal = vi.mocked(fetchCharacters).mock.calls[0]?.[2];

    rerender({ page: 2 });

    expect(previousSignal?.aborted).toBe(true);
    expect(fetchCharacters).toHaveBeenCalledTimes(2);
  });
});

describe('useCharacters search change cancellation', () => {
  it('should abort previous request when search changes', () => {
    mockPendingRequest();

    const { rerender } = renderHook(({ query }) => useCharacters(1, query), {
      initialProps: { query: 'rick' },
    });

    const previousSignal = vi.mocked(fetchCharacters).mock.calls[0]?.[2];

    rerender({ query: 'morty' });

    expect(previousSignal?.aborted).toBe(true);
    expect(fetchCharacters).toHaveBeenCalledTimes(2);
  });
});
describe('useCharacters cancelled request completion', () => {
  it('should ignore successful response from an aborted request', async () => {
    let resolveRequest!: (value: CharactersResponse) => void;

    vi.mocked(fetchCharacters)
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveRequest = resolve;
          }),
      )
      .mockReturnValue(new Promise(() => {}));

    const { result, rerender } = renderHook(({ page }) => useCharacters(page), {
      initialProps: { page: 1 },
    });

    rerender({ page: 2 });

    await act(() => resolveRequest(mockResponse));

    expect(result.current.characters).toEqual([]);
    expect(result.current.error).toBeNull();
  });

  it('should ignore error from an aborted request', async () => {
    let rejectRequest!: (error: Error) => void;

    vi.mocked(fetchCharacters)
      .mockImplementationOnce(
        () =>
          new Promise((_, reject) => {
            rejectRequest = reject;
          }),
      )
      .mockReturnValue(new Promise(() => {}));

    const { result, rerender } = renderHook(({ page }) => useCharacters(page), {
      initialProps: { page: 1 },
    });

    rerender({ page: 2 });

    await act(() => rejectRequest(new Error('Network error')));

    expect(result.current.error).toBeNull();
    expect(result.current.isLoading).toBe(true);
  });
});
