import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ErrorBoundary } from './ErrorBoundary';

interface ThrowErrorProps {
  shouldThrow: boolean;
}

function ThrowError({ shouldThrow }: ThrowErrorProps) {
  if (shouldThrow) {
    throw new Error('Test error');
  }

  return <p>Child content</p>;
}

function TestApp() {
  const [shouldThrow, setShouldThrow] = useState(true);

  return (
    <>
      <button type="button" onClick={() => setShouldThrow(false)}>
        Fix error
      </button>

      <ErrorBoundary>
        <ThrowError shouldThrow={shouldThrow} />
      </ErrorBoundary>
    </>
  );
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('ErrorBoundary rendering', () => {
  it('renders children when there is no error', () => {
    render(
      <ErrorBoundary>
        <p>Weather content</p>
      </ErrorBoundary>,
    );

    expect(screen.getByText('Weather content')).toBeInTheDocument();
  });

  it('renders fallback when a child throws', () => {
    render(
      <ErrorBoundary>
        <ThrowError shouldThrow />
      </ErrorBoundary>,
    );

    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });

  it('logs the caught error', () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    render(
      <ErrorBoundary>
        <ThrowError shouldThrow />
      </ErrorBoundary>,
    );

    expect(consoleErrorSpy).toHaveBeenCalledWith(
      'ErrorBoundary caught an error:',
      expect.objectContaining({
        message: 'Test error',
      }),
      expect.any(String),
    );
  });
});

describe('ErrorBoundary retry', () => {
  it('renders children again after retry when the error is resolved', () => {
    render(<TestApp />);

    expect(screen.getByText('Something went wrong')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Fix error' }));

    expect(screen.getByText('Something went wrong')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(screen.getByText('Child content')).toBeInTheDocument();
  });
});
