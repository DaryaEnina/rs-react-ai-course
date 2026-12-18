import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { usePagination } from './usePagination';

const TestComponent = () => {
  const { currentPage, isPageValid, handlePageChange } = usePagination();
  const location = useLocation();

  return (
    <>
      <output data-testid="current-page">{currentPage}</output>
      <output data-testid="is-page-valid">{String(isPageValid)}</output>
      <output data-testid="current-search">{location.search}</output>

      <button type="button" onClick={() => handlePageChange(3)}>
        Go to page 3
      </button>
    </>
  );
};

const renderWithRouter = (initialEntry: string) =>
  render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <TestComponent />
    </MemoryRouter>,
  );

const expectInvalidPage = (page: string) => {
  expect(screen.getByTestId('current-page')).toHaveTextContent('1');
  expect(screen.getByTestId('is-page-valid')).toHaveTextContent('false');
  expect(screen.getByTestId('current-search')).toHaveTextContent(`?page=${page}`);
};

describe('usePagination', () => {
  it('uses page 1 when page parameter is missing', () => {
    renderWithRouter('/characters');

    expect(screen.getByTestId('current-page')).toHaveTextContent('1');
    expect(screen.getByTestId('is-page-valid')).toHaveTextContent('true');
    expect(screen.getByTestId('current-search')).toBeEmptyDOMElement();
  });

  it('reads the current page from URL without changing it', () => {
    renderWithRouter('/characters?page=2');

    expect(screen.getByTestId('current-page')).toHaveTextContent('2');
    expect(screen.getByTestId('is-page-valid')).toHaveTextContent('true');
    expect(screen.getByTestId('current-search')).toHaveTextContent('?page=2');
  });

  it.each(['abc', '0', '-2', '2.5'])(
    'marks page parameter "%s" as invalid without changing URL',
    (page) => {
      renderWithRouter(`/characters?page=${page}`);

      expectInvalidPage(page);
    },
  );

  it('updates URL and preserves other query parameters', async () => {
    renderWithRouter('/characters?page=2&search=rick');

    fireEvent.click(screen.getByRole('button', { name: 'Go to page 3' }));

    await waitFor(() => {
      expect(screen.getByTestId('current-page')).toHaveTextContent('3');
      expect(screen.getByTestId('current-search')).toHaveTextContent('?page=3&search=rick');
    });
  });
});
