import type { Character, CharactersResponse } from '../types/character';

const API_URL = 'https://rickandmortyapi.com/api';

export const isNotFoundError = (error: unknown): boolean => {
  return error instanceof Error && error.message.endsWith(': 404');
};

export const fetchCharacters = async (
  page: number,
  searchQuery = '',
  signal?: AbortSignal,
): Promise<CharactersResponse> => {
  const params = new URLSearchParams({ page: String(page) });

  if (searchQuery.trim()) {
    params.set('name', searchQuery.trim());
  }

  const response = await fetch(`${API_URL}/character?${params.toString()}`, {
    signal,
  });

  if (!response.ok) {
    const error = new Error(`Failed to fetch characters: ${response.status}`);
    error.name = String(response.status);
    throw error;
  }

  return response.json() as Promise<CharactersResponse>;
};

export const fetchCharacter = async (id: number, signal?: AbortSignal): Promise<Character> => {
  const response = await fetch(`${API_URL}/character/${id}`, {
    signal,
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch character: ${response.status}`);
  }

  return response.json() as Promise<Character>;
};
