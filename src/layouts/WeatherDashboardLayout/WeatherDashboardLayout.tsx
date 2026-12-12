import { useState } from 'react';
import { SearchFeature } from '../../features/search/SearchFeature';
import { CurrentWeatherFeature } from '../../features/current-weather/CurrentWeatherFeature';
import type { Units } from '../../shared/types/units';
import './WeatherDashboardLayout.scss';

export function WeatherDashboardLayout() {
  const [city, setCity] = useState<string>('');
  const [units, setUnits] = useState<Units>('metric');

  return (
    <main className="weather-dashboard">
      <header className="weather-dashboard__header">
        <h1 className="weather-dashboard__title">Weather Dashboard</h1>
        <p className="weather-dashboard__subtitle">Find current weather in your city</p>
      </header>

      <SearchFeature onSearch={setCity} units={units} onUnitsChange={setUnits} />

      {city && <CurrentWeatherFeature city={city} units={units} />}
    </main>
  );
}
