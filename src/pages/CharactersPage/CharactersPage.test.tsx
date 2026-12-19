import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchCharacters } from '../../api/charactersApi';
import type { CharactersResponse } from '../../types/character';
import CharactersPage from './CharactersPage';

vi.mock('../../api/charactersApi', () => ({
  fetchCharacters: vi.fn(),
  isNotFoundError: vi.fn(
    (error: unknown) => error instanceof Error && error.message.endsWith(': 404'),
  ),
}));

const mockResponse: CharactersResponse = {
  info: {
    count: 2,
    pages: 3,
    next: 'next-page',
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

const LocationDisplay = () => {
  const location = useLocation();

  return (
    <output data-testid="location">
      {location.pathname}
      {location.search}
    </output>
  );
};

const renderPage = (initialEntry = '/characters') =>
  render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <LocationDisplay />
      <Routes>
        <Route path="/characters" element={<CharactersPage />} />
      </Routes>
    </MemoryRouter>,
  );

const mockSuccessfulResponse = () => {
  vi.mocked(fetchCharacters).mockResolvedValue(mockResponse);
};

const waitForCharacters = async () => {
  await screen.findByText('Rick Sanchez');
};

const expectUrlParam = (key: string, value: string) => {
  const location = screen.getByTestId('location').textContent ?? '';
  const url = new URL(location, 'http://localhost');

  expect(url.searchParams.get(key)).toBe(value);
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe('CharactersPage loading', () => {
  it('should show loading message while fetching characters', () => {
    vi.mocked(fetchCharacters).mockReturnValue(new Promise(() => {}));

    renderPage();

    expect(screen.getByText('Loading characters...')).toBeInTheDocument();
  });

  it('should display characters after successful loading', async () => {
    mockSuccessfulResponse();

    renderPage();

    await waitForCharacters();

    expect(screen.getByText('Morty Smith')).toBeInTheDocument();
  });

  it('should display an error when the request fails', async () => {
    vi.mocked(fetchCharacters).mockRejectedValue(new Error('Network error'));

    renderPage();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Failed to load characters. Please try again.',
    );
  });
});

describe('CharactersPage pagination initial state', () => {
  it('should read the current page from URL', async () => {
    mockSuccessfulResponse();

    renderPage('/characters?page=2');

    await waitForCharacters();

    expect(fetchCharacters).toHaveBeenCalledWith(2, '', expect.any(AbortSignal));
    expectUrlParam('page', '2');
  });

  it('should disable Previous button on the first page', async () => {
    mockSuccessfulResponse();

    renderPage('/characters?page=1');

    await waitForCharacters();

    expect(screen.getByRole('button', { name: /previous/iu })).toBeDisabled();
  });
});

describe('CharactersPage pagination navigation', () => {
  it('should navigate to the next page', async () => {
    mockSuccessfulResponse();

    renderPage('/characters?page=1');

    await waitForCharacters();

    fireEvent.click(screen.getByRole('button', { name: /next/iu }));

    await waitFor(() => {
      expectUrlParam('page', '2');
    });
  });

  it('should navigate to the previous page', async () => {
    mockSuccessfulResponse();

    renderPage('/characters?page=2');

    await waitForCharacters();

    fireEvent.click(screen.getByRole('button', { name: /previous/iu }));

    await waitFor(() => {
      expectUrlParam('page', '1');
    });
  });
});

describe('CharactersPage pagination query params', () => {
  it('should preserve search query when changing page', async () => {
    mockSuccessfulResponse();

    renderPage('/characters?page=1&search=rick');

    await waitForCharacters();

    fireEvent.click(screen.getByRole('button', { name: /next/iu }));

    await waitFor(() => {
      expectUrlParam('page', '2');
      expectUrlParam('search', 'rick');
    });
  });
});

describe('CharactersPage search initial state', () => {
  it('should read search query from URL', async () => {
    mockSuccessfulResponse();

    renderPage('/characters?page=1&search=rick');

    await waitForCharacters();

    expect(screen.getByRole('searchbox')).toHaveValue('rick');
    expect(fetchCharacters).toHaveBeenCalledWith(1, 'rick', expect.any(AbortSignal));
  });
});

describe('CharactersPage search updates', () => {
  it('should update search query and reset page to 1', async () => {
    mockSuccessfulResponse();

    renderPage('/characters?page=3');

    await waitForCharacters();

    fireEvent.change(screen.getByRole('searchbox'), {
      target: { value: 'morty' },
    });

    await waitFor(() => {
      expectUrlParam('search', 'morty');
      expectUrlParam('page', '1');
    });
  });

  it('should remove search query when input is cleared', async () => {
    mockSuccessfulResponse();

    renderPage('/characters?page=3&search=rick');

    await waitForCharacters();

    fireEvent.change(screen.getByRole('searchbox'), {
      target: { value: '' },
    });

    await waitFor(() => {
      const location = screen.getByTestId('location').textContent ?? '';
      const url = new URL(location, 'http://localhost');

      expect(url.searchParams.has('search')).toBe(false);
      expect(url.searchParams.get('page')).toBe('1');
    });
  });

  it('should show no results message when search returns 404', async () => {
    vi.mocked(fetchCharacters).mockRejectedValue(new Error('Failed to fetch characters: 404'));

    renderPage('/characters?search=unknown');

    expect(await screen.findByRole('alert')).toHaveTextContent('No characters found.');
  });
});

describe('CharactersPage invalid pagination', () => {
  it('should show an error for an invalid page format', () => {
    renderPage('/characters?page=abc');

    expect(screen.getByRole('alert')).toHaveTextContent('Page not found. Invalid page number.');
    expect(fetchCharacters).not.toHaveBeenCalled();
  });

  it('should show an error when page exceeds total pages', async () => {
    mockSuccessfulResponse();

    renderPage('/characters?page=999');

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Page not found. Invalid page number.',
    );
  });
});
