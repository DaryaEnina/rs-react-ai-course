import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchCharacter } from '../../api/charactersApi';
import type { Character } from '../../types/character';
import CharacterDetailsPage from './CharacterDetailsPage';

vi.mock('../../api/charactersApi', () => ({
  fetchCharacter: vi.fn(),
}));

const mockCharacter: Character = {
  id: 2,
  name: 'Morty Smith',
  status: 'Alive',
  species: 'Human',
  image: 'morty.jpg',
};

const LocationDisplay = () => {
  const location = useLocation();

  return <output data-testid="location">{location.pathname + location.search}</output>;
};

const renderCharacterDetails = (initialEntry = '/characters/2?page=1') => {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/characters" element={<p>Character list</p>} />
        <Route path="/characters/:characterId" element={<CharacterDetailsPage />} />
      </Routes>
      <LocationDisplay />
    </MemoryRouter>,
  );
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe('CharacterDetailsPage loading', () => {
  it('should show loading state', () => {
    vi.mocked(fetchCharacter).mockReturnValue(new Promise<Character>(() => {}));

    renderCharacterDetails();

    expect(screen.getByText('Loading character...')).toBeInTheDocument();
  });

  it('should display character details', async () => {
    vi.mocked(fetchCharacter).mockResolvedValue(mockCharacter);

    renderCharacterDetails();

    expect(await screen.findByText('Morty Smith')).toBeInTheDocument();
    expect(screen.getByText('Species: Human')).toBeInTheDocument();
    expect(screen.getByText('Status: Alive')).toBeInTheDocument();
    expect(screen.getByAltText('Morty Smith')).toHaveAttribute('src', 'morty.jpg');
  });
});

describe('CharacterDetailsPage errors', () => {
  it('should show not found message', async () => {
    vi.mocked(fetchCharacter).mockRejectedValue(new Error('Failed to fetch character: 404'));

    renderCharacterDetails('/characters/999?page=2');

    expect(await screen.findByText('Character not found.')).toBeInTheDocument();
  });

  it('should show general error', async () => {
    vi.mocked(fetchCharacter).mockRejectedValue(new Error('Network error'));

    renderCharacterDetails();

    expect(
      await screen.findByText('Failed to load character. Please try again.'),
    ).toBeInTheDocument();
  });
});

describe('CharacterDetailsPage navigation', () => {
  it('should close details and preserve query parameters', async () => {
    const user = userEvent.setup();
    vi.mocked(fetchCharacter).mockResolvedValue(mockCharacter);

    renderCharacterDetails('/characters/2?page=3');

    await screen.findByText('Morty Smith');
    await user.click(screen.getByRole('link', { name: 'Close' }));

    expect(screen.getByText('Character list')).toBeInTheDocument();
    expect(screen.getByTestId('location')).toHaveTextContent('/characters?page=3');
  });
});
