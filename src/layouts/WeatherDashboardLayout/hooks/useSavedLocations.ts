import { useCallback, useEffect, useReducer, type Dispatch } from 'react';
import type { WeatherData } from '../../../features/current-weather/api/weatherApi';
import {
  fetchWeatherByCoordinates,
  type ForecastData,
} from '../../../features/current-weather/api/forecastApi';
import type { RefreshableLocation } from '../../../features/saved-locations/hooks/useSavedLocationRefresh';
import {
  initialSavedLocationsState,
  savedLocationsReducer,
  type SavedLocationsAction,
} from '../../../features/saved-locations/model/savedLocationsReducer';
import { useLocalStorage } from '../../../shared/hooks/useLocalStorage';
import type { SavedLocation } from '../../../shared/types/savedLocation';
import type { Units } from '../../../shared/types/units';

type PersistedSavedLocation = Omit<SavedLocation, 'status' | 'error'>;

const SAVED_LOCATIONS_STORAGE_KEY = 'saved-locations';

const EMPTY_PERSISTED_LOCATIONS: PersistedSavedLocation[] = [];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isPersistedSavedLocation(value: unknown): value is PersistedSavedLocation {
  if (!isRecord(value)) {
    return false;
  }

  if (
    typeof value.id !== 'string' ||
    typeof value.name !== 'string' ||
    typeof value.latitude !== 'number' ||
    !Number.isFinite(value.latitude) ||
    typeof value.longitude !== 'number' ||
    !Number.isFinite(value.longitude) ||
    (value.units !== 'metric' && value.units !== 'imperial')
  ) {
    return false;
  }

  if (
    value.weather !== undefined &&
    (!isRecord(value.weather) ||
      typeof value.weather.tempC !== 'number' ||
      !Number.isFinite(value.weather.tempC) ||
      typeof value.weather.code !== 'number' ||
      !Number.isFinite(value.weather.code) ||
      typeof value.weather.fetchedAt !== 'number' ||
      !Number.isFinite(value.weather.fetchedAt))
  ) {
    return false;
  }

  return true;
}

function isPersistedSavedLocationArray(value: unknown): value is PersistedSavedLocation[] {
  return Array.isArray(value) && value.every((item) => isPersistedSavedLocation(item));
}

function toPersistedSavedLocation(location: SavedLocation): PersistedSavedLocation {
  return {
    id: location.id,
    name: location.name,
    latitude: location.latitude,
    longitude: location.longitude,
    units: location.units,
    ...(location.weather ? { weather: { ...location.weather } } : {}),
  };
}

function restoreSavedLocation(location: PersistedSavedLocation): SavedLocation {
  return {
    id: location.id,
    name: location.name,
    latitude: location.latitude,
    longitude: location.longitude,
    units: location.units,
    ...(location.weather ? { weather: { ...location.weather } } : {}),
    status: 'idle',
  };
}

function createSavedWeather(data: Pick<WeatherData, 'tempC' | 'weatherCode'>) {
  return {
    tempC: data.tempC,
    code: data.weatherCode,
    fetchedAt: Date.now(),
  };
}

function createSavedLocation(weather: WeatherData, units: Units): SavedLocation {
  return {
    id: `${weather.latitude}-${weather.longitude}`,
    name: weather.city,
    latitude: weather.latitude,
    longitude: weather.longitude,
    units,
    weather: createSavedWeather(weather),
    status: 'success',
  };
}

function createRefreshedWeather(data: ForecastData) {
  return {
    tempC: data.tempC,
    code: data.weatherCode,
    fetchedAt: Date.now(),
  };
}

function useSavedLocationRefreshActions(dispatch: Dispatch<SavedLocationsAction>) {
  const handleRefreshLocation = useCallback(
    (location: RefreshableLocation, signal: AbortSignal) =>
      fetchWeatherByCoordinates(location.latitude, location.longitude, location.units, signal),
    [],
  );

  const handleRefreshStart = useCallback(
    (id: string) => {
      dispatch({ type: 'SET_LOCATION_LOADING', payload: { id } });
    },
    [dispatch],
  );

  const handleRefreshSuccess = useCallback(
    (id: string, data: ForecastData) => {
      dispatch({
        type: 'SET_LOCATION_WEATHER',
        payload: {
          id,
          weather: createRefreshedWeather(data),
        },
      });
    },
    [dispatch],
  );

  const handleRefreshError = useCallback(
    (id: string, error: string) => {
      dispatch({
        type: 'SET_LOCATION_ERROR',
        payload: { id, error },
      });
    },
    [dispatch],
  );

  return {
    handleRefreshLocation,
    handleRefreshStart,
    handleRefreshSuccess,
    handleRefreshError,
  };
}

export function useSavedLocations(units: Units) {
  const { readStoredValue, writeStoredValue } = useLocalStorage<PersistedSavedLocation[]>(
    SAVED_LOCATIONS_STORAGE_KEY,
    EMPTY_PERSISTED_LOCATIONS,
    isPersistedSavedLocationArray,
  );

  const [savedLocations, dispatch] = useReducer(
    savedLocationsReducer,
    initialSavedLocationsState,
    () => readStoredValue().map((location) => restoreSavedLocation(location)),
  );

  useEffect(() => {
    writeStoredValue(savedLocations.map((location) => toPersistedSavedLocation(location)));
  }, [savedLocations, writeStoredValue]);

  const handleAddLocation = useCallback(
    (weather: WeatherData) => {
      dispatch({
        type: 'ADD_LOCATION',
        payload: createSavedLocation(weather, units),
      });
    },
    [dispatch, units],
  );

  const handleRemoveLocation = useCallback(
    (id: string) => {
      dispatch({ type: 'REMOVE_LOCATION', payload: { id } });
    },
    [dispatch],
  );

  const refreshActions = useSavedLocationRefreshActions(dispatch);

  return {
    savedLocations,
    handleAddLocation,
    handleRemoveLocation,
    ...refreshActions,
  };
}
