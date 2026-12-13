import { useCallback, useReducer, type Dispatch } from 'react';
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
import type { SavedLocation } from '../../../shared/types/savedLocation';
import type { Units } from '../../../shared/types/units';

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
  const [savedLocations, dispatch] = useReducer(savedLocationsReducer, initialSavedLocationsState);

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
