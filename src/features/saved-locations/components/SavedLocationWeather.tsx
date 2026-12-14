import type { SavedLocation } from '../../../shared/types/savedLocation';
import { WeatherCard } from '../../../shared/components/WeatherCard/WeatherCard';
import { getWeatherCondition } from '../../current-weather/utils/weatherConditions';

interface SavedLocationWeatherProps {
  location: SavedLocation;
}

function convertTemperature(tempC: number, units: SavedLocation['units']): number {
  const temperature = units === 'imperial' ? (tempC * 9) / 5 + 32 : tempC;

  return Number(temperature.toFixed(1));
}

export function SavedLocationWeather({ location }: SavedLocationWeatherProps) {
  if (!location.weather) return null;

  const condition = getWeatherCondition(location.weather.code);

  return (
    <WeatherCard
      city={location.name}
      country=""
      temperature={convertTemperature(location.weather.tempC, location.units)}
      units={location.units}
      description={condition.description}
      icon={condition.icon}
      variant="compact"
    />
  );
}
