import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { App } from './App';

const renderApp = (initialEntry: string) =>
  render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <App />
    </MemoryRouter>,
  );

const expectSharedLayout = () => {
  expect(
    screen.getByRole('heading', {
      level: 1,
      name: /character catalog/iu,
    }),
  ).toBeInTheDocument();
};

describe('App characters route', () => {
  it('renders the characters page with the shared layout', () => {
    renderApp('/characters');

    expectSharedLayout();

    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Character Catalog',
      }),
    ).toBeInTheDocument();

    expect(screen.getByText('Loading characters...')).toBeInTheDocument();
  });

  it('renders character details inside the characters layout', () => {
    renderApp('/characters/42');

    expectSharedLayout();

    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Character Catalog',
      }),
    ).toBeInTheDocument();

    expect(screen.getByText('Character details')).toBeInTheDocument();
    expect(screen.getByText('Loading characters...')).toBeInTheDocument();
  });
});

describe('App about route', () => {
  it('renders the about page with the shared layout', () => {
    renderApp('/about');

    expectSharedLayout();
    expect(screen.getByRole('heading', { name: 'About' })).toBeInTheDocument();
  });
});
