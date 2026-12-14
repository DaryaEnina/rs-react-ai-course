import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { SavedLocation } from '../../shared/types/savedLocation';
import type { ForecastData } from '../current-weather/api/forecastApi';
import type { RefreshableLocation } from './hooks/useSavedLocationRefresh';
import { SavedLocationsFeature } from './SavedLocationsFeature';
import { WeatherNetworkError } from '../current-weather/api/weatherErrors/WeatherNetworkError';

const berlin: SavedLocation = {
  id: '52.52-13.405',
  name: 'Berlin',
  latitude: 52.52,
  longitude: 13.405,
  units: 'metric',
  weather: {
    tempC: 18,
    code: 0,
    fetchedAt: Date.now(),
  },
  status: 'success',
};

const forecastData: ForecastData = {
  temperature: 20,
  tempC: 20,
  weatherCode: 1,
};

function renderFeature(
  locations: SavedLocation[] = [berlin],
  onRefresh: (location: RefreshableLocation, signal: AbortSignal) => Promise<ForecastData> = vi
    .fn()
    .mockResolvedValue(forecastData),
) {
  const onRemove = vi.fn();
  const onRefreshStart = vi.fn();
  const onRefreshSuccess = vi.fn();
  const onRefreshError = vi.fn();

  const result = render(
    <SavedLocationsFeature
      locations={locations}
      onRemove={onRemove}
      onRefresh={onRefresh}
      onRefreshStart={onRefreshStart}
      onRefreshSuccess={onRefreshSuccess}
      onRefreshError={onRefreshError}
    />,
  );

  return {
    ...result,
    onRemove,
    onRefresh,
    onRefreshStart,
    onRefreshSuccess,
    onRefreshError,
  };
}

describe('SavedLocationsFeature: rendering', () => {
  it('renders an empty state when there are no saved locations', () => {
    renderFeature([]);

    expect(screen.getByText('No saved locations yet.')).toBeInTheDocument();
  });

  it('renders a saved location and its weather', () => {
    renderFeature();

    expect(screen.getByText('Berlin')).toBeInTheDocument();
    expect(screen.getByText('Saved location')).toBeInTheDocument();
    expect(screen.getByText('18')).toBeInTheDocument();
    expect(screen.getByText('°C')).toBeInTheDocument();
  });

  it('displays the saved location in Fahrenheit', () => {
    renderFeature([{ ...berlin, units: 'imperial' }]);

    expect(screen.getByText('64')).toBeInTheDocument();
    expect(screen.getByText('°F')).toBeInTheDocument();
  });
});

describe('SavedLocationsFeature: user actions', () => {
  it('calls onRemove when the remove button is clicked', () => {
    const { onRemove } = renderFeature();

    fireEvent.click(screen.getByRole('button', { name: 'Remove Berlin' }));

    expect(onRemove).toHaveBeenCalledWith(berlin.id);
  });

  it('starts refreshing a location when Refresh is clicked', async () => {
    const { onRefresh, onRefreshStart, onRefreshSuccess } = renderFeature();

    fireEvent.click(screen.getByRole('button', { name: 'Refresh Berlin' }));

    await waitFor(() => {
      expect(onRefreshStart).toHaveBeenCalledWith(berlin.id);
      expect(onRefresh).toHaveBeenCalledWith(
        {
          id: berlin.id,
          latitude: berlin.latitude,
          longitude: berlin.longitude,
          units: berlin.units,
        },
        expect.any(AbortSignal),
      );
      expect(onRefreshSuccess).toHaveBeenCalledWith(berlin.id, forecastData);
    });
  });
});

describe('SavedLocationsFeature: refresh states', () => {
  it('keeps the previous weather visible while refreshing', () => {
    const { rerender } = renderFeature();

    rerender(
      <SavedLocationsFeature
        locations={[{ ...berlin, status: 'loading' }]}
        onRemove={vi.fn()}
        onRefresh={vi.fn().mockResolvedValue(forecastData)}
        onRefreshStart={vi.fn()}
        onRefreshSuccess={vi.fn()}
        onRefreshError={vi.fn()}
      />,
    );

    expect(screen.getByText('18')).toBeInTheDocument();
    expect(screen.getByText('°C')).toBeInTheDocument();
    expect(screen.getByText('Updating...')).toBeInTheDocument();
  });

  it('keeps the previous weather visible when refresh fails', () => {
    renderFeature([
      {
        ...berlin,
        status: 'error',
        error: 'Unable to refresh weather.',
      },
    ]);

    expect(screen.getByText('18')).toBeInTheDocument();
    expect(screen.getByText('Unable to refresh weather.')).toBeInTheDocument();
  });
});

describe('SavedLocationsFeature: request errors and cleanup', () => {
  it('shows a friendly message when the refresh request fails', async () => {
    const onRefresh = vi
      .fn()
      .mockRejectedValue(new WeatherNetworkError(new TypeError('Network error')));
    const { onRefreshError } = renderFeature([berlin], onRefresh);

    fireEvent.click(screen.getByRole('button', { name: 'Refresh Berlin' }));

    await waitFor(() => {
      expect(onRefreshError).toHaveBeenCalledWith(
        berlin.id,
        'Unable to connect. Please check your internet connection.',
      );
    });
  });

  it('aborts the refresh request when the item is removed', async () => {
    let requestSignal: AbortSignal | undefined;

    const onRefresh = vi.fn((_location: RefreshableLocation, signal: AbortSignal) => {
      requestSignal = signal;
      return new Promise<ForecastData>(() => {});
    });

    const { rerender } = renderFeature([berlin], onRefresh);

    fireEvent.click(screen.getByRole('button', { name: 'Refresh Berlin' }));

    await waitFor(() => {
      expect(requestSignal).toBeDefined();
    });

    rerender(
      <SavedLocationsFeature
        locations={[]}
        onRemove={vi.fn()}
        onRefresh={onRefresh}
        onRefreshStart={vi.fn()}
        onRefreshSuccess={vi.fn()}
        onRefreshError={vi.fn()}
      />,
    );

    expect(requestSignal?.aborted).toBe(true);
  });
});
