import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SearchFeature } from './SearchFeature';

describe('SearchFeature: city search', () => {
  it('renders the city input and search button', () => {
    render(<SearchFeature onSearch={vi.fn()} units="metric" onUnitsChange={vi.fn()} />);

    expect(screen.getByRole('textbox', { name: 'City name' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Search' })).toBeInTheDocument();
  });

  it('calls onSearch with the trimmed city name', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();

    render(<SearchFeature onSearch={onSearch} units="metric" onUnitsChange={vi.fn()} />);

    await user.type(screen.getByRole('textbox', { name: 'City name' }), '  Berlin  ');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(onSearch).toHaveBeenCalledExactlyOnceWith('Berlin');
  });

  it('does not submit an empty or whitespace-only city', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();

    render(<SearchFeature onSearch={onSearch} units="metric" onUnitsChange={vi.fn()} />);

    const input = screen.getByRole('textbox', { name: 'City name' });

    await user.click(screen.getByRole('button', { name: 'Search' }));
    await user.type(input, '   ');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(onSearch).not.toHaveBeenCalled();
  });

  it('clears the input after successful submission', async () => {
    const user = userEvent.setup();

    render(<SearchFeature onSearch={vi.fn()} units="metric" onUnitsChange={vi.fn()} />);

    const input = screen.getByRole('textbox', { name: 'City name' });

    await user.type(input, 'Berlin');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(input).toHaveValue('');
  });
});

describe('SearchFeature: temperature units', () => {
  it('calls onUnitsChange when temperature units are selected', async () => {
    const user = userEvent.setup();
    const onUnitsChange = vi.fn();

    render(<SearchFeature onSearch={vi.fn()} units="metric" onUnitsChange={onUnitsChange} />);

    await user.click(screen.getByRole('button', { name: '°F' }));

    expect(onUnitsChange).toHaveBeenCalledExactlyOnceWith('imperial');
  });

  it('marks the selected temperature unit with aria-pressed', async () => {
    const user = userEvent.setup();
    const onUnitsChange = vi.fn();

    const { rerender } = render(
      <SearchFeature onSearch={vi.fn()} units="metric" onUnitsChange={onUnitsChange} />,
    );

    const celsiusButton = screen.getByRole('button', { name: '°C' });
    const fahrenheitButton = screen.getByRole('button', { name: '°F' });

    expect(celsiusButton).toHaveAttribute('aria-pressed', 'true');
    expect(fahrenheitButton).toHaveAttribute('aria-pressed', 'false');

    await user.click(fahrenheitButton);

    rerender(<SearchFeature onSearch={vi.fn()} units="imperial" onUnitsChange={onUnitsChange} />);

    expect(celsiusButton).toHaveAttribute('aria-pressed', 'false');
    expect(fahrenheitButton).toHaveAttribute('aria-pressed', 'true');
  });
});
