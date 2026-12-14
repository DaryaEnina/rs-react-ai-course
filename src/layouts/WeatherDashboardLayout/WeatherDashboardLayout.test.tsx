import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { WeatherDashboardLayout } from './WeatherDashboardLayout';
import type { Units } from '../../shared/types/units';

vi.mock('../../features/search/SearchFeature', () => ({
  SearchFeature: ({
    onSearch,
    units,
    onUnitsChange,
  }: {
    onSearch: (city: string) => void;
    units: Units;
    onUnitsChange: (units: Units) => void;
  }) => (
    <div>
      <button onClick={() => onSearch('Berlin')}>Search Berlin</button>
      <button onClick={() => onUnitsChange('imperial')}>Select Fahrenheit</button>
      <span data-testid="selected-units">{units}</span>
    </div>
  ),
}));

vi.mock('../../features/current-weather/CurrentWeatherFeature', () => ({
  CurrentWeatherFeature: ({ city, units }: { city: string; units: Units }) => (
    <div data-testid="current-weather">
      {city} - {units}
    </div>
  ),
}));

describe('WeatherDashboardLayout', () => {
  it('renders the dashboard heading and subtitle', () => {
    render(<WeatherDashboardLayout />);

    expect(screen.getByRole('heading', { name: 'Weather Dashboard' })).toBeInTheDocument();

    expect(screen.getByText('Find current weather in your city')).toBeInTheDocument();
  });

  it('does not render weather before a city is selected', () => {
    render(<WeatherDashboardLayout />);

    expect(screen.queryByTestId('current-weather')).not.toBeInTheDocument();
  });

  it('passes the selected city to CurrentWeatherFeature', async () => {
    const user = userEvent.setup();

    render(<WeatherDashboardLayout />);

    await user.click(screen.getByRole('button', { name: 'Search Berlin' }));

    expect(screen.getByTestId('current-weather')).toHaveTextContent('Berlin - metric');
  });

  it('updates units and passes them to CurrentWeatherFeature', async () => {
    const user = userEvent.setup();

    render(<WeatherDashboardLayout />);

    await user.click(screen.getByRole('button', { name: 'Search Berlin' }));

    await user.click(screen.getByRole('button', { name: 'Select Fahrenheit' }));

    expect(screen.getByTestId('selected-units')).toHaveTextContent('imperial');

    expect(screen.getByTestId('current-weather')).toHaveTextContent('Berlin - imperial');
  });
});
