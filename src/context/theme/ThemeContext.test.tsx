import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ThemeProvider, useTheme } from './ThemeContext';

const ThemeConsumer = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <div>
      <span>Current theme: {theme}</span>
      <button type="button" onClick={toggleTheme}>
        Toggle theme
      </button>
    </div>
  );
};

describe('ThemeProvider', () => {
  it('provides light theme by default', () => {
    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>,
    );

    expect(screen.getByText('Current theme: light')).toBeInTheDocument();
    expect(document.querySelector('[data-theme="light"]')).toBeInTheDocument();
  });

  it('switches theme from light to dark', () => {
    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Toggle theme' }));

    expect(screen.getByText('Current theme: dark')).toBeInTheDocument();
    expect(document.querySelector('[data-theme="dark"]')).toBeInTheDocument();
  });

  it('switches theme from dark to light', () => {
    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>,
    );

    const toggleButton = screen.getByRole('button', { name: 'Toggle theme' });

    fireEvent.click(toggleButton);
    fireEvent.click(toggleButton);

    expect(screen.getByText('Current theme: light')).toBeInTheDocument();
    expect(document.querySelector('[data-theme="light"]')).toBeInTheDocument();
  });
});

describe('useTheme', () => {
  it('throws error when used outside ThemeProvider', () => {
    expect(() => render(<ThemeConsumer />)).toThrow('useTheme must be used within ThemeProvider');
  });
});
