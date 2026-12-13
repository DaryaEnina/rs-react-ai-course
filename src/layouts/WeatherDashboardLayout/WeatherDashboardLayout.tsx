import { useState } from 'react';
import { CurrentWeatherFeature } from '../../features/current-weather/CurrentWeatherFeature';
import { SavedLocationsFeature } from '../../features/saved-locations/SavedLocationsFeature';
import { SearchFeature } from '../../features/search/SearchFeature';
import type { Units } from '../../shared/types/units';
import { useSavedLocations } from './hooks/useSavedLocations';
import './WeatherDashboardLayout.scss';

export function WeatherDashboardLayout() {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');

  const {
    savedLocations,
    handleAddLocation,
    handleRemoveLocation,
    handleRefreshLocation,
    handleRefreshStart,
    handleRefreshSuccess,
    handleRefreshError,
  } = useSavedLocations(units);

  return (
    <main className="weather-dashboard">
      <header className="weather-dashboard__header">
        <h1 className="weather-dashboard__title">Weather Dashboard</h1>
        <p className="weather-dashboard__subtitle">Find current weather in your city</p>
      </header>

      <SearchFeature onSearch={setCity} units={units} onUnitsChange={setUnits} />

      {city && (
        <CurrentWeatherFeature city={city} units={units} onAddLocation={handleAddLocation} />
      )}

      <SavedLocationsFeature
        locations={savedLocations}
        onRemove={handleRemoveLocation}
        onRefresh={handleRefreshLocation}
        onRefreshStart={handleRefreshStart}
        onRefreshSuccess={handleRefreshSuccess}
        onRefreshError={handleRefreshError}
      />
    </main>
  );
}
