import { WeatherCard } from '../../shared/components/WeatherCard/WeatherCard';
import type { Units } from '../../shared/types/units';
import { getWeatherCondition } from './utils/weatherConditions';
import { useCurrentWeather } from './hooks/useCurrentWeather';
import type { WeatherData } from './api/weatherApi';
import './CurrentWeatherFeature.scss';

interface CurrentWeatherFeatureProps {
  city: string;
  units: Units;
  onAddLocation: (weather: WeatherData) => void;
}

export function CurrentWeatherFeature({ city, units, onAddLocation }: CurrentWeatherFeatureProps) {
  const { weather, isLoading, error } = useCurrentWeather({ city, units });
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
        <>
          <WeatherCard
            city={weather.city}
            country={weather.country}
            temperature={weather.temperature}
            units={units}
            description={condition.description}
            icon={condition.icon}
          />

          <button
            type="button"
            className="current-weather__add"
            onClick={() => onAddLocation(weather)}
          >
            Add to Saved Locations
          </button>
        </>
      )}
    </section>
  );
}
