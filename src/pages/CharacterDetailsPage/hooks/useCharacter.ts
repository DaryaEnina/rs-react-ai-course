import { useEffect, useState } from 'react';
import { fetchCharacter } from '../../../api/charactersApi';
import type { Character } from '../../../types/character';

const ERROR_MESSAGE = 'Failed to load character. Please try again.';
const NOT_FOUND_MESSAGE = 'Character not found.';

export const useCharacter = (id: number) => {
  const [character, setCharacter] = useState<Character | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    const loadCharacter = async () => {
      setIsLoading(true);
      setError(null);
      setCharacter(null);

      try {
        const data = await fetchCharacter(id, controller.signal);

        if (controller.signal.aborted) return;

        setCharacter(data);
      } catch (caughtError) {
        if (controller.signal.aborted) return;

        const isNotFound = caughtError instanceof Error && caughtError.message.endsWith(': 404');

        setError(isNotFound ? NOT_FOUND_MESSAGE : ERROR_MESSAGE);
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    loadCharacter();

    return () => controller.abort();
  }, [id]);

  return { character, isLoading, error };
};
