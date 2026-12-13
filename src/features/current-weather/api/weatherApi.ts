import type { Units } from '../../../shared/types/units';
import { searchLocation } from './geocodingApi';
import { fetchWeatherByCoordinates } from './forecastApi';

export interface WeatherData {
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  temperature: number;
  tempC: number;
  weatherCode: number;
}

export async function fetchCurrentWeather(
  city: string,
  units: Units,
  signal: AbortSignal,
): Promise<WeatherData> {
  const location = await searchLocation(city, signal);

  const forecast = await fetchWeatherByCoordinates(
    location.latitude,
    location.longitude,
    units,
    signal,
  );

  return {
    city: location.name,
    country: location.country ?? '',
    latitude: location.latitude,
    longitude: location.longitude,
    temperature: forecast.temperature,
    tempC: forecast.tempC,
    weatherCode: forecast.weatherCode,
  };
}
