import { renderHook, act } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { useCharacterSearch } from './useCharacterSearch';

const createWrapper = (initialEntry: string) => {
  const Wrapper = ({ children }: { children: React.ReactNode }) => (
    <MemoryRouter initialEntries={[initialEntry]}>{children}</MemoryRouter>
  );

  return Wrapper;
};

const useSearchParamsState = () => {
  const { searchQuery, handleSearchChange } = useCharacterSearch();
  const location = useLocation();

  return {
    searchQuery,
    handleSearchChange,
    searchParams: new URLSearchParams(location.search),
  };
};

describe('useCharacterSearch initial state', () => {
  it('should return an empty string when search is missing', () => {
    const { result } = renderHook(() => useSearchParamsState(), {
      wrapper: createWrapper('/characters?page=1'),
    });

    expect(result.current.searchQuery).toBe('');
  });

  it('should read search query from URL', () => {
    const { result } = renderHook(() => useSearchParamsState(), {
      wrapper: createWrapper('/characters?page=2&search=rick'),
    });

    expect(result.current.searchQuery).toBe('rick');
  });
});

describe('useCharacterSearch URL updates', () => {
  it('should update search and reset page to 1', () => {
    const { result } = renderHook(() => useSearchParamsState(), {
      wrapper: createWrapper('/characters?page=3'),
    });

    act(() => {
      result.current.handleSearchChange('morty');
    });

    expect(result.current.searchParams.get('search')).toBe('morty');
    expect(result.current.searchParams.get('page')).toBe('1');
  });

  it('should remove search parameter when input is cleared', () => {
    const { result } = renderHook(() => useSearchParamsState(), {
      wrapper: createWrapper('/characters?page=3&search=rick'),
    });

    act(() => {
      result.current.handleSearchChange('');
    });

    expect(result.current.searchParams.has('search')).toBe(false);
    expect(result.current.searchParams.get('page')).toBe('1');
  });

  it('should preserve other query parameters', () => {
    const { result } = renderHook(() => useSearchParamsState(), {
      wrapper: createWrapper('/characters?page=3&filter=alive'),
    });

    act(() => {
      result.current.handleSearchChange('rick');
    });

    expect(result.current.searchParams.get('filter')).toBe('alive');
    expect(result.current.searchParams.get('search')).toBe('rick');
  });
});
