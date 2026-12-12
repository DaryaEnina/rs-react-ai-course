import { useEffect, useState } from 'react';
import { fetchCurrentWeather, type WeatherData } from './api/weatherApi';
import { WeatherCard } from '../../shared/components/WeatherCard/WeatherCard';
import type { Units } from '../../shared/types/units';
import { getWeatherCondition } from './utils/weatherConditions';
import './CurrentWeatherFeature.scss';

interface CurrentWeatherFeatureProps {
  city: string;
  units: Units;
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
    case 'Failed to fetch weather':
      return 'Unable to load weather. Please try again.';
    case 'Invalid response from geocoding service':
    case 'Invalid response from weather service':
      return 'Weather service returned invalid data. Please try again.';
    default:
      return 'Unable to load weather. Please try again.';
  }
}

export function CurrentWeatherFeature({ city, units }: CurrentWeatherFeatureProps) {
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
        setError(getErrorMessage(caughtError));
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    void loadWeather();

    return () => {
      controller.abort();
    };
  }, [city, units]);

  const condition = weather ? getWeatherCondition(weather.weatherCode) : null;

  return (
    <section className="current-weather">
      {isLoading && <output className="current-weather__status">Loading weather...</output>}

      {error && (
        <p className="current-weather__error" role="alert">
          {error}
        </p>
      )}

      {weather && condition && (
        <WeatherCard
          city={weather.city}
          country={weather.country}
          temperature={weather.temperature}
          units={units}
          description={condition.description}
          icon={condition.icon}
        />
      )}
    </section>
  );
}
