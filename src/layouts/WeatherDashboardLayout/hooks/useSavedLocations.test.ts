import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchWeatherByCoordinates } from '../../../features/current-weather/api/forecastApi';
import type { WeatherData } from '../../../features/current-weather/api/weatherApi';
import { useSavedLocations } from './useSavedLocations';

vi.mock('../../../features/current-weather/api/forecastApi', () => ({
  fetchWeatherByCoordinates: vi.fn(),
}));

const weatherData: WeatherData = {
  city: 'Berlin',
  country: 'Germany',
  latitude: 52.52,
  longitude: 13.405,
  temperature: 18,
  tempC: 18,
  weatherCode: 0,
};

const forecastData = {
  temperature: 68,
  tempC: 20,
  weatherCode: 1,
};

describe('useSavedLocations', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(fetchWeatherByCoordinates).mockResolvedValue(forecastData);
  });

  it('creates a saved location from current weather', () => {
    const { result } = renderHook(() => useSavedLocations('metric'));

    const beforeAdd = Date.now();

    act(() => {
      result.current.handleAddLocation(weatherData);
    });

    const location = result.current.savedLocations[0];

    expect(location).toMatchObject({
      id: '52.52-13.405',
      name: 'Berlin',
      latitude: 52.52,
      longitude: 13.405,
      units: 'metric',
      weather: {
        tempC: 18,
        code: 0,
      },
      status: 'success',
    });
    expect(location.weather?.fetchedAt).toBeGreaterThanOrEqual(beforeAdd);
  });

  it('keeps the units selected when the location was added', () => {
    const { result, rerender } = renderHook(
      ({ units }: { units: 'metric' | 'imperial' }) => useSavedLocations(units),
      { initialProps: { units: 'metric' as 'metric' | 'imperial' } },
    );

    act(() => {
      result.current.handleAddLocation(weatherData);
    });

    rerender({ units: 'imperial' });

    expect(result.current.savedLocations[0].units).toBe('metric');
  });

  it('refreshes a location using its own coordinates and units', async () => {
    const { result } = renderHook(() => useSavedLocations('metric'));
    const signal = new AbortController().signal;

    act(() => {
      result.current.handleAddLocation(weatherData);
    });

    const location = result.current.savedLocations[0];

    await result.current.handleRefreshLocation(
      {
        id: location.id,
        latitude: location.latitude,
        longitude: location.longitude,
        units: 'imperial',
      },
      signal,
    );

    expect(fetchWeatherByCoordinates).toHaveBeenCalledWith(52.52, 13.405, 'imperial', signal);
  });

  it('maps refreshed forecast data to saved location weather', () => {
    const { result } = renderHook(() => useSavedLocations('metric'));

    act(() => {
      result.current.handleAddLocation(weatherData);
      result.current.handleRefreshSuccess('52.52-13.405', forecastData);
    });

    expect(result.current.savedLocations[0]).toMatchObject({
      status: 'success',
      weather: {
        tempC: 20,
        code: 1,
      },
    });
    expect(result.current.savedLocations[0].weather?.fetchedAt).toBeTypeOf('number');
  });

  it('removes a saved location', () => {
    const { result } = renderHook(() => useSavedLocations('metric'));

    act(() => {
      result.current.handleAddLocation(weatherData);
      result.current.handleRemoveLocation('52.52-13.405');
    });

    expect(result.current.savedLocations).toEqual([]);
  });
});
