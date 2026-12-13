import { describe, expect, it } from 'vitest';
import type { SavedLocation } from '../../../shared/types/savedLocation';
import {
  initialSavedLocationsState,
  savedLocationsReducer,
  type SavedLocationsState,
} from './savedLocationsReducer';

const berlin: SavedLocation = {
  id: '52.52-13.405',
  name: 'Berlin',
  latitude: 52.52,
  longitude: 13.405,
  units: 'metric',
  status: 'idle',
};

const paris: SavedLocation = {
  id: '48.8566-2.3522',
  name: 'Paris',
  latitude: 48.8566,
  longitude: 2.3522,
  units: 'metric',
  status: 'idle',
};

describe('savedLocationsReducer: adding locations', () => {
  it('returns an empty array as initial state', () => {
    expect(initialSavedLocationsState).toEqual([]);
  });

  it('adds a new location', () => {
    const result = savedLocationsReducer(initialSavedLocationsState, {
      type: 'ADD_LOCATION',
      payload: berlin,
    });

    expect(result).toEqual([berlin]);
  });

  it('does not change an existing location with the same id', () => {
    const existingBerlin: SavedLocation = {
      ...berlin,
      units: 'imperial',
      weather: {
        tempC: 18.5,
        code: 2,
        fetchedAt: 1765627200000,
      },
      status: 'loading',
    };

    const state: SavedLocationsState = [existingBerlin];

    const result = savedLocationsReducer(state, {
      type: 'ADD_LOCATION',
      payload: berlin,
    });

    expect(result).toHaveLength(1);
    expect(result[0]).toEqual(existingBerlin);
    expect(result).toBe(state);
  });
});

describe('savedLocationsReducer: removing locations', () => {
  it('removes a location by id', () => {
    const state: SavedLocationsState = [berlin, paris];

    const result = savedLocationsReducer(state, {
      type: 'REMOVE_LOCATION',
      payload: { id: berlin.id },
    });

    expect(result).toEqual([paris]);
  });

  it('keeps the state unchanged when removing an unknown location', () => {
    const state: SavedLocationsState = [berlin];

    const result = savedLocationsReducer(state, {
      type: 'REMOVE_LOCATION',
      payload: { id: 'unknown' },
    });

    expect(result).toEqual(state);
  });
});

describe('savedLocationsReducer: successful refresh', () => {
  it('sets a location status to loading and clears the error', () => {
    const state: SavedLocationsState = [{ ...berlin, status: 'error', error: 'Network error' }];

    const result = savedLocationsReducer(state, {
      type: 'SET_LOCATION_LOADING',
      payload: { id: berlin.id },
    });

    expect(result[0]).toEqual({
      ...berlin,
      status: 'loading',
      error: undefined,
    });
  });

  it('saves weather data and sets status to success', () => {
    const state: SavedLocationsState = [{ ...berlin, status: 'loading' }];
    const weather = {
      tempC: 18.5,
      code: 2,
      fetchedAt: 1765627200000,
    };

    const result = savedLocationsReducer(state, {
      type: 'SET_LOCATION_WEATHER',
      payload: { id: berlin.id, weather },
    });

    expect(result[0]).toEqual({
      ...berlin,
      weather,
      status: 'success',
      error: undefined,
    });
  });
});

describe('savedLocationsReducer: refresh errors', () => {
  it('sets an error and changes status to error', () => {
    const state: SavedLocationsState = [{ ...berlin, status: 'loading' }];

    const result = savedLocationsReducer(state, {
      type: 'SET_LOCATION_ERROR',
      payload: {
        id: berlin.id,
        error: 'Network error',
      },
    });

    expect(result[0]).toEqual({
      ...berlin,
      status: 'error',
      error: 'Network error',
    });
  });
});

describe('savedLocationsReducer: immutability', () => {
  it('does not modify state when updating an unknown location', () => {
    const state: SavedLocationsState = [berlin];

    const result = savedLocationsReducer(state, {
      type: 'SET_LOCATION_LOADING',
      payload: { id: 'unknown' },
    });

    expect(result).toEqual(state);
  });

  it('does not mutate the original state', () => {
    const state: SavedLocationsState = [berlin];

    const result = savedLocationsReducer(state, {
      type: 'SET_LOCATION_LOADING',
      payload: { id: berlin.id },
    });

    expect(state[0].status).toBe('idle');
    expect(result[0].status).toBe('loading');
    expect(result).not.toBe(state);
  });
});
