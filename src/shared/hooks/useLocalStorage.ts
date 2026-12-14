import { useCallback } from 'react';

interface UseLocalStorage<T> {
  readStoredValue: () => T;
  writeStoredValue: (value: T) => void;
}

function readFromStorage<T>(key: string, initialValue: T, isValid?: (raw: unknown) => raw is T): T {
  if (typeof window === 'undefined') {
    return initialValue;
  }

  try {
    const storedValue = window.localStorage.getItem(key);

    if (storedValue === null) {
      return initialValue;
    }

    const parsedValue: unknown = JSON.parse(storedValue);

    if (isValid && !isValid(parsedValue)) {
      return initialValue;
    }

    return parsedValue as T;
  } catch {
    return initialValue;
  }
}

function writeToStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    const serializedValue = JSON.stringify(value);

    if (serializedValue === undefined) {
      return;
    }

    window.localStorage.setItem(key, serializedValue);
  } catch {
    // Storage может быть недоступен или переполнен.
  }
}

export function useLocalStorage<T>(
  key: string,
  initialValue: T,
  isValid?: (raw: unknown) => raw is T,
): UseLocalStorage<T> {
  const readStoredValue = useCallback(
    () => readFromStorage(key, initialValue, isValid),
    [key, initialValue, isValid],
  );

  const writeStoredValue = useCallback((value: T) => writeToStorage(key, value), [key]);

  return {
    readStoredValue,
    writeStoredValue,
  };
}
