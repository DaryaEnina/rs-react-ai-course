import { useEffect, useState } from 'react';
import { fetchCurrentWeather, type WeatherData } from '../api/weatherApi';
import type { Units } from '../../../shared/types/units';

interface UseCurrentWeatherProps {
  city: string;
  units: Units;
}

interface UseCurrentWeatherResult {
  weather: WeatherData | null;
  isLoading: boolean;
  error: string | null;
}

function getErrorMessage(error: unknown): string {
  if (!(error instanceof Error)) {
    return 'Something went wrong. Please try again.';
  }

  switch (error.message) {
    case 'City not found':
      return 'City not found. Please check the city name.';
    case 'Failed to find city':
      return 'Unable to find the city. Please try again.';
    case 'Invalid response from geocoding service':
    case 'Invalid response from weather service':
      return 'Weather service returned invalid data. Please try again.';
    default:
      return 'Unable to load weather. Please try again.';
  }
}

export function useCurrentWeather({
  city,
  units,
}: UseCurrentWeatherProps): UseCurrentWeatherResult {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    const loadWeather = async () => {
      setIsLoading(true);
      setError(null);
      setWeather(null);

      try {
        const data = await fetchCurrentWeather(city, units, controller.signal);

        if (!controller.signal.aborted) {
          setWeather(data);
        }
      } catch (caughtError) {
        if (!controller.signal.aborted) {
          setError(getErrorMessage(caughtError));
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    void loadWeather();

    return () => controller.abort();
  }, [city, units]);

  return { weather, isLoading, error };
}
