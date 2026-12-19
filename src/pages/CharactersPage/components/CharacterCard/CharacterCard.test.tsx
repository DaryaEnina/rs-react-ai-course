import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import type { Character } from '../../../../types/character';
import CharacterCard from './CharacterCard';

const mockCharacter: Character = {
  id: 1,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  image: 'rick.jpg',
};

const LocationDisplay = () => {
  const location = useLocation();

  return (
    <p data-testid="location">
      {location.pathname}
      {location.search}
    </p>
  );
};

const renderCharacterCard = (initialEntry: string) =>
  render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/characters" element={<CharacterCard character={mockCharacter} />} />
        <Route path="/characters/:characterId" element={<LocationDisplay />} />
      </Routes>
    </MemoryRouter>,
  );

describe('CharacterCard navigation', () => {
  it('should preserve existing page and search parameters', async () => {
    renderCharacterCard('/characters?page=3&search=rick');

    await screen.findByRole('link', { name: /rick sanchez/iu }).then((link) => {
      link.click();
    });

    expect(await screen.findByTestId('location')).toHaveTextContent(
      '/characters/1?page=3&search=rick',
    );
  });

  it('should add page=1 when page parameter is missing', async () => {
    renderCharacterCard('/characters?search=rick');

    await screen.findByRole('link', { name: /rick sanchez/iu }).then((link) => {
      link.click();
    });

    expect(await screen.findByTestId('location')).toHaveTextContent(
      '/characters/1?search=rick&page=1',
    );
  });
});
