import type { SavedLocation } from '../../../shared/types/savedLocation';

export type SavedLocationsState = SavedLocation[];

export type SavedLocationsAction =
  | { type: 'ADD_LOCATION'; payload: SavedLocation }
  | { type: 'REMOVE_LOCATION'; payload: { id: string } }
  | { type: 'SET_LOCATION_LOADING'; payload: { id: string } }
  | {
      type: 'SET_LOCATION_WEATHER';
      payload: {
        id: string;
        weather: NonNullable<SavedLocation['weather']>;
      };
    }
  | { type: 'SET_LOCATION_ERROR'; payload: { id: string; error: string } };

export const initialSavedLocationsState: SavedLocationsState = [];

function updateLocation(
  state: SavedLocationsState,
  id: string,
  update: (location: SavedLocation) => SavedLocation,
): SavedLocationsState {
  return state.map((location) => (location.id === id ? update(location) : location));
}

function addLocation(state: SavedLocationsState, newLocation: SavedLocation): SavedLocationsState {
  const exists = state.some((location) => location.id === newLocation.id);

  if (exists) {
    return state;
  }

  return [...state, newLocation];
}

export function savedLocationsReducer(
  state: SavedLocationsState,
  action: SavedLocationsAction,
): SavedLocationsState {
  switch (action.type) {
    case 'ADD_LOCATION':
      return addLocation(state, action.payload);

    case 'REMOVE_LOCATION':
      return state.filter((location) => location.id !== action.payload.id);

    case 'SET_LOCATION_LOADING':
      return updateLocation(state, action.payload.id, (location) => ({
        ...location,
        status: 'loading',
        error: undefined,
      }));

    case 'SET_LOCATION_WEATHER':
      return updateLocation(state, action.payload.id, (location) => ({
        ...location,
        weather: action.payload.weather,
        status: 'success',
        error: undefined,
      }));

    case 'SET_LOCATION_ERROR':
      return updateLocation(state, action.payload.id, (location) => ({
        ...location,
        status: 'error',
        error: action.payload.error,
      }));

    default:
      return state;
  }
}
