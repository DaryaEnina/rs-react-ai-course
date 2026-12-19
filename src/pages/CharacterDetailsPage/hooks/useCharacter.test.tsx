import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchCharacter } from '../../../api/charactersApi';
import type { Character } from '../../../types/character';
import { useCharacter } from './useCharacter';

vi.mock('../../../api/charactersApi', () => ({
  fetchCharacter: vi.fn(),
}));

const mockCharacter: Character = {
  id: 1,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  image: 'rick.jpg',
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe('useCharacter initial state', () => {
  it('should start loading', () => {
    vi.mocked(fetchCharacter).mockReturnValue(new Promise(() => {}));

    const { result } = renderHook(() => useCharacter(1));

    expect(result.current.isLoading).toBe(true);
    expect(result.current.character).toBeNull();
    expect(result.current.error).toBeNull();
  });
});

describe('useCharacter data loading', () => {
  it('should load character successfully', async () => {
    vi.mocked(fetchCharacter).mockResolvedValue(mockCharacter);

    const { result } = renderHook(() => useCharacter(1));

    await waitFor(() => {
      expect(result.current.character).toEqual(mockCharacter);
    });

    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('should show not found message for 404', async () => {
    vi.mocked(fetchCharacter).mockRejectedValue(new Error('Failed to fetch character: 404'));

    const { result } = renderHook(() => useCharacter(999));

    await waitFor(() => {
      expect(result.current.error).toBe('Character not found.');
    });

    expect(result.current.isLoading).toBe(false);
  });

  it('should show general error for other failures', async () => {
    vi.mocked(fetchCharacter).mockRejectedValue(new Error('Network error'));

    const { result } = renderHook(() => useCharacter(1));

    await waitFor(() => {
      expect(result.current.error).toBe('Failed to load character. Please try again.');
    });

    expect(result.current.isLoading).toBe(false);
  });
});

describe('useCharacter request cancellation', () => {
  it('should abort previous request when ID changes', async () => {
    vi.mocked(fetchCharacter).mockReturnValue(new Promise(() => {}));

    const { rerender } = renderHook(({ id }) => useCharacter(id), {
      initialProps: { id: 1 },
    });

    const firstSignal = vi.mocked(fetchCharacter).mock.calls[0][1];

    rerender({ id: 2 });

    await waitFor(() => {
      expect(firstSignal?.aborted).toBe(true);
    });

    expect(fetchCharacter).toHaveBeenCalledTimes(2);
  });
});

describe('useCharacter cancelled successful request', () => {
  it('should ignore successful response from an aborted request', async () => {
    let resolveRequest!: (value: Character) => void;

    vi.mocked(fetchCharacter)
      .mockImplementationOnce(
        () =>
          new Promise<Character>((resolve) => {
            resolveRequest = resolve;
          }),
      )
      .mockReturnValue(new Promise(() => {}));

    const { result, rerender } = renderHook(({ id }) => useCharacter(id), {
      initialProps: { id: 1 },
    });

    rerender({ id: 2 });

    await act(() => resolveRequest(mockCharacter));

    expect(result.current.character).toBeNull();
    expect(result.current.error).toBeNull();
    expect(result.current.isLoading).toBe(true);
  });
});

describe('useCharacter cancelled failed request', () => {
  it('should ignore error from an aborted request', async () => {
    let rejectRequest!: (error: Error) => void;

    vi.mocked(fetchCharacter)
      .mockImplementationOnce(
        () =>
          new Promise<Character>((_, reject) => {
            rejectRequest = reject;
          }),
      )
      .mockReturnValue(new Promise(() => {}));

    const { result, rerender } = renderHook(({ id }) => useCharacter(id), {
      initialProps: { id: 1 },
    });

    rerender({ id: 2 });

    await act(() => rejectRequest(new Error('Network error')));

    expect(result.current.character).toBeNull();
    expect(result.current.error).toBeNull();
    expect(result.current.isLoading).toBe(true);
  });
});
