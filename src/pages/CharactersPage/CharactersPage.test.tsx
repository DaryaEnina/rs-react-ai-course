import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchCharacters } from '../../api/charactersApi';
import type { CharactersResponse } from '../../types/character';
import CharactersPage from './CharactersPage';

vi.mock('../../api/charactersApi', () => ({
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

const LocationDisplay = () => {
  const { pathname, search } = useLocation();

  return (
    <output data-testid="location">
      {pathname}
      {search}
    </output>
  );
};

const renderPage = (initialEntry = '/characters') =>
  render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <CharactersPage />
      <LocationDisplay />
    </MemoryRouter>,
  );

const waitForCharacters = async () => {
  expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
};

const mockSuccessfulResponse = () => {
  vi.mocked(fetchCharacters).mockResolvedValue(mockResponse);
};

const getPaginationButton = (name: 'Previous' | 'Next') => screen.getByRole('button', { name });

const expectPageUrl = async (page: number) => {
  await waitFor(() => {
    expect(screen.getByTestId('location')).toHaveTextContent(`/characters?page=${page}`);
  });
};

describe('CharactersPage loading', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSuccessfulResponse();
  });

  it('should display loading state', () => {
    vi.mocked(fetchCharacters).mockReturnValue(new Promise(() => {}));

    renderPage();

    expect(screen.getByText('Loading characters...')).toBeInTheDocument();
  });

  it('should display characters after loading', async () => {
    renderPage();

    await waitForCharacters();

    expect(screen.getByText('Morty Smith')).toBeInTheDocument();
    expect(screen.getByText('Page 1 of 5')).toBeInTheDocument();
  });

  it('should display API error', async () => {
    vi.mocked(fetchCharacters).mockRejectedValue(new Error('API error'));

    renderPage();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Failed to load characters. Please try again.',
    );
  });
});

describe('CharactersPage pagination', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSuccessfulResponse();
  });

  it('should load the page specified in URL', async () => {
    renderPage('/characters?page=2');

    await waitForCharacters();

    expect(fetchCharacters).toHaveBeenCalledWith(2, expect.any(AbortSignal));
    expect(screen.getByText('Page 2 of 5')).toBeInTheDocument();
  });

  it('should update URL and load next page', async () => {
    renderPage();

    await waitForCharacters();
    fireEvent.click(getPaginationButton('Next'));

    await expectPageUrl(2);

    expect(fetchCharacters).toHaveBeenLastCalledWith(2, expect.any(AbortSignal));
  });

  it('should update URL and load previous page', async () => {
    renderPage('/characters?page=2');

    await waitForCharacters();
    fireEvent.click(getPaginationButton('Previous'));

    await expectPageUrl(1);

    expect(fetchCharacters).toHaveBeenLastCalledWith(1, expect.any(AbortSignal));
  });

  it('should disable Previous button on first page', async () => {
    renderPage();

    await waitForCharacters();

    expect(getPaginationButton('Previous')).toBeDisabled();
  });
});

describe('CharactersPage invalid pages', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should show error for invalid page format without fetching', () => {
    renderPage('/characters?page=abc');

    expect(screen.getByRole('alert')).toHaveTextContent('Page not found. Invalid page number.');
    expect(fetchCharacters).not.toHaveBeenCalled();
    expect(screen.getByTestId('location')).toHaveTextContent('/characters?page=abc');
  });

  it('should show error when page does not exist', async () => {
    vi.mocked(fetchCharacters).mockRejectedValue(new Error('Failed to fetch characters: 404'));

    renderPage('/characters?page=999');

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Page not found. Invalid page number.',
    );
    expect(fetchCharacters).toHaveBeenCalledWith(999, expect.any(AbortSignal));
    expect(screen.getByTestId('location')).toHaveTextContent('/characters?page=999');
  });
});
