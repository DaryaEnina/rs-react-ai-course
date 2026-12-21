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
  it('should render characters page with shared layout', () => {
    renderApp('/characters');

    expectSharedLayout();
    expect(screen.getByText('Loading characters...')).toBeInTheDocument();
  });

  it('should render character details inside characters layout', () => {
    renderApp('/characters/42');

    expectSharedLayout();
    expect(screen.getByText('Loading character...')).toBeInTheDocument();
  });
});

describe('App about route', () => {
  it('should render about page with shared layout', () => {
    renderApp('/about');

    expectSharedLayout();
    expect(screen.getByRole('heading', { name: 'About' })).toBeInTheDocument();
  });
});

describe('App not found route', () => {
  it('should render 404 page for unknown routes', () => {
    renderApp('/unknown/path');

    expectSharedLayout();
    expect(screen.getByRole('heading', { name: '404' })).toBeInTheDocument();

    expect(screen.getByRole('link', { name: 'Back to home' })).toHaveAttribute(
      'href',
      '/characters?page=1',
    );
  });
});
