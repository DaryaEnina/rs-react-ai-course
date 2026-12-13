import type { Units } from '../../types/units';
import { WeatherIcon } from '../WeatherIcon/WeatherIcon';
import './WeatherCard.scss';

interface WeatherCardProps {
  city: string;
  country: string;
  temperature: number;
  units: Units;
  description: string;
  icon: string;
  variant?: 'default' | 'compact';
}

export function WeatherCard({
  city,
  country,
  temperature,
  units,
  description,
  icon,
  variant = 'default',
}: WeatherCardProps) {
  return (
    <article className={`weather-card weather-card--${variant}`}>
      <header className="weather-card__header">
        <h2 className="weather-card__city">{country ? `${city}, ${country}` : city}</h2>
        <span className="weather-card__label">
          {variant === 'compact' ? 'Saved location' : 'Current weather'}
        </span>
      </header>

      <div className="weather-card__data">
        <div className="weather-card__main">
          <WeatherIcon icon={icon} />

          <p className="weather-card__temperature">
            {Math.round(temperature)}
            <span>{units === 'metric' ? '°C' : '°F'}</span>
          </p>
        </div>

        <p className="weather-card__description">{description}</p>
      </div>
    </article>
  );
}
