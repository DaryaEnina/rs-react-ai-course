import type { PropsWithChildren } from 'react';
import { act, renderHook, waitFor } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { usePagination } from './usePagination';

const createWrapper = (initialEntry: string) => {
  const Wrapper = ({ children }: PropsWithChildren) => (
    <MemoryRouter initialEntries={[initialEntry]}>{children}</MemoryRouter>
  );

  return Wrapper;
};

const usePaginationWithLocation = () => {
  const pagination = usePagination();
  const location = useLocation();

  return { ...pagination, search: location.search };
};

describe('usePagination initial page', () => {
  it('should add page=1 when page parameter is missing', async () => {
    const { result } = renderHook(usePaginationWithLocation, {
      wrapper: createWrapper('/characters'),
    });

    expect(result.current.currentPage).toBe(1);
    expect(result.current.isPageValid).toBe(true);

    await waitFor(() => {
      expect(result.current.search).toBe('?page=1');
    });
  });

  it('should preserve search when adding the default page', async () => {
    const { result } = renderHook(usePaginationWithLocation, {
      wrapper: createWrapper('/characters?search=rick'),
    });

    await waitFor(() => {
      expect(result.current.search).toBe('?search=rick&page=1');
    });
  });
});

describe('usePagination page validation', () => {
  it('should read the current page from URL', () => {
    const { result } = renderHook(usePaginationWithLocation, {
      wrapper: createWrapper('/characters?page=3'),
    });

    expect(result.current.currentPage).toBe(3);
    expect(result.current.isPageValid).toBe(true);
    expect(result.current.search).toBe('?page=3');
  });

  it.each(['abc', '0', '-2', '2.5'])(
    'should mark page "%s" as invalid without changing URL',
    (page) => {
      const { result } = renderHook(usePaginationWithLocation, {
        wrapper: createWrapper(`/characters?page=${page}`),
      });

      expect(result.current.currentPage).toBe(1);
      expect(result.current.isPageValid).toBe(false);
      expect(result.current.search).toBe(`?page=${page}`);
    },
  );
});

describe('usePagination page change', () => {
  it('should update page and preserve other query parameters', async () => {
    const { result } = renderHook(usePaginationWithLocation, {
      wrapper: createWrapper('/characters?page=1&search=rick'),
    });

    act(() => {
      result.current.handlePageChange(2);
    });

    await waitFor(() => {
      expect(result.current.currentPage).toBe(2);
      expect(result.current.search).toBe('?page=2&search=rick');
    });
  });
});
