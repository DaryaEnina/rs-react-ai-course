import { useEffect } from 'react';
import type { SavedLocation } from '../../../shared/types/savedLocation';
import { WeatherNetworkError } from '../../current-weather/api/weatherErrors/WeatherNetworkError';
import { WeatherResponseError } from '../../current-weather/api/weatherErrors/WeatherResponseError';
import type { ForecastData } from './../../current-weather/api/forecastApi';

export type RefreshableLocation = Pick<SavedLocation, 'id' | 'latitude' | 'longitude' | 'units'>;

interface UseSavedLocationRefreshProps {
  location: SavedLocation;
  refreshVersion: number;
  onRefresh: (location: RefreshableLocation, signal: AbortSignal) => Promise<ForecastData>;
  onRefreshStart: (id: string) => void;
  onRefreshSuccess: (id: string, weather: ForecastData) => void;
  onRefreshError: (id: string, error: string) => void;
}

function getRefreshErrorMessage(error: unknown): string {
  if (error instanceof WeatherNetworkError) {
    return 'Unable to connect. Please check your internet connection.';
  }

  if (error instanceof WeatherResponseError) {
    return 'Received invalid weather data. Please try again later.';
  }

  return 'Unable to refresh weather. Please try again.';
}

export function useSavedLocationRefresh({
  location,
  refreshVersion,
  onRefresh,
  onRefreshStart,
  onRefreshSuccess,
  onRefreshError,
}: UseSavedLocationRefreshProps): void {
  const { id, latitude, longitude, units } = location;

  useEffect(() => {
    if (refreshVersion === 0) return;

    const controller = new AbortController();
    let isActive = true;

    const refreshWeather = async () => {
      onRefreshStart(id);

      try {
        const data = await onRefresh({ id, latitude, longitude, units }, controller.signal);

        if (isActive && !controller.signal.aborted) {
          onRefreshSuccess(id, data);
        }
      } catch (error) {
        if (isActive && !controller.signal.aborted) {
          onRefreshError(id, getRefreshErrorMessage(error));
        }
      }
    };

    void refreshWeather();

    return () => {
      isActive = false;
      controller.abort();
    };
  }, [
    refreshVersion,
    id,
    latitude,
    longitude,
    units,
    onRefresh,
    onRefreshStart,
    onRefreshSuccess,
    onRefreshError,
  ]);
}
