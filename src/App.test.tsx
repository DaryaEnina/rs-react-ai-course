import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { App } from './App';

describe('App routing', () => {
  it('renders the characters page with the shared layout', () => {
    render(
      <MemoryRouter initialEntries={['/characters']}>
        <App />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('heading', { level: 1, name: /character catalog/iu }),
    ).toBeInTheDocument();

    expect(screen.getByRole('heading', { name: 'Characters' })).toBeInTheDocument();

    expect(screen.getByText('Characters list placeholder')).toBeInTheDocument();
  });

  it('renders the about page with the shared layout', () => {
    render(
      <MemoryRouter initialEntries={['/about']}>
        <App />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('heading', { level: 1, name: /character catalog/iu }),
    ).toBeInTheDocument();

    expect(screen.getByRole('heading', { name: 'About' })).toBeInTheDocument();
  });

  it('renders character details inside the characters layout', () => {
    render(
      <MemoryRouter initialEntries={['/characters/42']}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByText('Characters list placeholder')).toBeInTheDocument();
    expect(screen.getByText('Character details')).toBeInTheDocument();
  });
});
