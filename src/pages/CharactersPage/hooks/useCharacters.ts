import { useEffect, useState } from 'react';
import { fetchCharacters, isNotFoundError } from '../../../api/charactersApi';
import type { Character } from '../../../types/character';

const ERROR_MESSAGE = 'Failed to load characters. Please try again.';
const INVALID_PAGE_MESSAGE = 'Page not found. Invalid page number.';
const NO_RESULTS_MESSAGE = 'No characters found.';

export const useCharacters = (currentPage: number, searchQuery = '', enabled = true) => {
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
        const data = await fetchCharacters(currentPage, searchQuery, controller.signal);

        if (controller.signal.aborted) return;

        setCharacters(data.results);
        setTotalPages(data.info.pages);
      } catch (caughtError) {
        if (controller.signal.aborted) return;

        setError(getErrorMessage(caughtError, searchQuery));
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    };

    loadCharacters();

    return () => controller.abort();
  }, [currentPage, searchQuery, enabled]);

  return { characters, isLoading: enabled && isLoading, error, totalPages };
};

const getErrorMessage = (error: unknown, searchQuery: string): string => {
  if (!isNotFoundError(error)) return ERROR_MESSAGE;

  return searchQuery.trim() ? NO_RESULTS_MESSAGE : INVALID_PAGE_MESSAGE;
};
