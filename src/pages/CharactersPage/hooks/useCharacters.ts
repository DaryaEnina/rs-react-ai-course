import { useEffect, useState } from 'react';
import { fetchCharacters, isNotFoundError } from '../../../api/charactersApi';
import type { Character } from '../../../types/character';

const ERROR_MESSAGE = 'Failed to load characters. Please try again.';
const INVALID_PAGE_MESSAGE = 'Page not found. Invalid page number.';

export const useCharacters = (currentPage: number, enabled = true) => {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    if (!enabled) return;

    const controller = new AbortController();

    const loadCharacters = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const data = await fetchCharacters(currentPage, controller.signal);

        if (controller.signal.aborted) return;

        setCharacters(data.results);
        setTotalPages(data.info.pages);
      } catch (caughtError) {
        if (controller.signal.aborted) return;

        const message = isNotFoundError(caughtError) ? INVALID_PAGE_MESSAGE : ERROR_MESSAGE;

        setError(message);
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    loadCharacters();

    return () => controller.abort();
  }, [currentPage, enabled]);

  return {
    characters,
    isLoading: enabled && isLoading,
    error,
    totalPages,
  };
};
