import { useState } from 'react';
import type { SavedLocation } from '../../shared/types/savedLocation';
import type { ForecastData } from '../current-weather/api/forecastApi';
import { useSavedLocationRefresh, type RefreshableLocation } from './hooks/useSavedLocationRefresh';
import { SavedLocationWeather } from './components/SavedLocationWeather';
import { SavedLocationStatus } from './components/SavedLocationStatus';
import { SavedLocationActions } from './components/SavedLocationActions';
import './SavedLocationsFeature.scss';

interface SavedLocationsFeatureProps {
  locations: SavedLocation[];
  onRemove: (id: string) => void;
  onRefresh: (location: RefreshableLocation, signal: AbortSignal) => Promise<ForecastData>;
  onRefreshStart: (id: string) => void;
  onRefreshSuccess: (id: string, weather: ForecastData) => void;
  onRefreshError: (id: string, error: string) => void;
}

interface SavedLocationItemProps {
  location: SavedLocation;
  onRemove: (id: string) => void;
  onRefresh: (location: RefreshableLocation, signal: AbortSignal) => Promise<ForecastData>;
  onRefreshStart: (id: string) => void;
  onRefreshSuccess: (id: string, weather: ForecastData) => void;
  onRefreshError: (id: string, error: string) => void;
}

function SavedLocationItem({
  location,
  onRemove,
  onRefresh,
  onRefreshStart,
  onRefreshSuccess,
  onRefreshError,
}: SavedLocationItemProps) {
  const [refreshVersion, setRefreshVersion] = useState(0);

  useSavedLocationRefresh({
    location,
    refreshVersion,
    onRefresh,
    onRefreshStart,
    onRefreshSuccess,
    onRefreshError,
  });

  const isLoading = location.status === 'loading';

  return (
    <li className="saved-locations__item">
      <div className="saved-locations__content">
        <SavedLocationWeather location={location} />
        <SavedLocationStatus
          status={location.status}
          error={location.error}
          hasWeather={Boolean(location.weather)}
        />
      </div>

      <SavedLocationActions
        name={location.name}
        isLoading={isLoading}
        onRefresh={() => setRefreshVersion((version) => version + 1)}
        onRemove={() => onRemove(location.id)}
      />
    </li>
  );
}

export function SavedLocationsFeature({
  locations,
  onRemove,
  onRefresh,
  onRefreshStart,
  onRefreshSuccess,
  onRefreshError,
}: SavedLocationsFeatureProps) {
  return (
    <section className="saved-locations">
      <h2 className="saved-locations__title">Saved locations</h2>

      {locations.length === 0 ? (
        <p className="saved-locations__empty">No saved locations yet.</p>
      ) : (
        <ul className="saved-locations__list">
          {locations.map((location) => (
            <SavedLocationItem
              key={location.id}
              location={location}
              onRemove={onRemove}
              onRefresh={onRefresh}
              onRefreshStart={onRefreshStart}
              onRefreshSuccess={onRefreshSuccess}
              onRefreshError={onRefreshError}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
