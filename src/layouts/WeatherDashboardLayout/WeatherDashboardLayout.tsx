import { useState } from 'react';
import { CurrentWeatherFeature } from '../../features/current-weather/CurrentWeatherFeature';
import { SavedLocationsFeature } from '../../features/saved-locations/SavedLocationsFeature';
import { SearchFeature } from '../../features/search/SearchFeature';
import type { Units } from '../../shared/types/units';
import { useSavedLocations } from './hooks/useSavedLocations';
import './WeatherDashboardLayout.scss';

interface ErrorBoundaryTestTriggerProps {
  shouldThrow: boolean;
}

function ErrorBoundaryTestTrigger({ shouldThrow }: ErrorBoundaryTestTriggerProps) {
  if (shouldThrow) {
    throw new Error('Test error: Error Boundary demonstration');
  }

  return null;
}

export function WeatherDashboardLayout() {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');
  const [shouldThrow, setShouldThrow] = useState(false);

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

        <button
          className="error-boundary__button"
          type="button"
          onClick={() => setShouldThrow(true)}
        >
          Test Error Boundary
        </button>

        <ErrorBoundaryTestTrigger shouldThrow={shouldThrow} />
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
