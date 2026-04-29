/**
 * Rick and Morty API Service
 *
 * This file contains all the functions that communicate with the Rick and Morty API.
 * The base URL is: https://rickandmortyapi.com/api
 *
 * HOW IT WORKS:
 * 1. We use `fetch()` — a built-in JavaScript function that makes HTTP requests
 * 2. `fetch()` returns a Promise, so we use `async/await` to wait for the response
 * 3. We call `response.json()` to parse the JSON data into a JavaScript object
 * 4. We return the data (or throw an error if something went wrong)
 */

const BASE_URL = 'https://rickandmortyapi.com/api';

// ─── TYPE DEFINITIONS ────────────────────────────────────────────────
// These describe the shape of the data we get back from the API

export interface Character {
  id: number;
  name: string;
  status: 'Alive' | 'Dead' | 'unknown';
  species: string;
  type: string;
  gender: 'Female' | 'Male' | 'Genderless' | 'unknown';
  origin: {
    name: string;
    url: string;
  };
  location: {
    name: string;
    url: string;
  };
  image: string;
  episode: string[];
  url: string;
  created: string;
}

export interface Location {
  id: number;
  name: string;
  type: string;
  dimension: string;
  residents: string[];
  url: string;
  created: string;
}

export interface Episode {
  id: number;
  name: string;
  air_date: string;
  episode: string; // e.g. "S01E01"
  characters: string[];
  url: string;
  created: string;
}

/** The API wraps paginated results in this structure */
export interface ApiResponse<T> {
  info: {
    count: number;
    pages: number;
    next: string | null;
    prev: string | null;
  };
  results: T[];
}

export interface CharacterFilters {
  name?: string;
  status?: 'alive' | 'dead' | 'unknown' | '';
  species?: string;
  gender?: string;
}

// ─── API FUNCTIONS ───────────────────────────────────────────────────

/**
 * Fetches a paginated list of characters, with optional filters.
 *
 * Example URL: https://rickandmortyapi.com/api/character/?page=1&name=rick&status=alive
 */
export async function getCharacters(
  page: number = 1,
  filters: CharacterFilters = {}
): Promise<ApiResponse<Character>> {
  // Build the query string from the filters
  const params = new URLSearchParams();
  params.append('page', String(page));

  if (filters.name) params.append('name', filters.name);
  if (filters.status) params.append('status', filters.status);
  if (filters.species) params.append('species', filters.species);
  if (filters.gender) params.append('gender', filters.gender);

  const url = `${BASE_URL}/character/?${params.toString()}`;

  // Make the HTTP GET request
  const response = await fetch(url);

  // If the response is not OK (e.g. 404 means no results found), throw an error
  if (!response.ok) {
    if (response.status === 404) {
      // The API returns 404 when no characters match the filters
      return { info: { count: 0, pages: 0, next: null, prev: null }, results: [] };
    }
    throw new Error(`API Error: ${response.status}`);
  }

  // Parse the JSON response and return it
  const data: ApiResponse<Character> = await response.json();
  return data;
}

/**
 * Fetches a single character by their ID.
 *
 * Example URL: https://rickandmortyapi.com/api/character/1
 */
export async function getCharacterById(id: number): Promise<Character> {
  const response = await fetch(`${BASE_URL}/character/${id}`);

  if (!response.ok) {
    throw new Error(`Character not found (${response.status})`);
  }

  const data: Character = await response.json();
  return data;
}

/**
 * Fetches a paginated list of locations.
 *
 * Example URL: https://rickandmortyapi.com/api/location/?page=1
 */
export async function getLocations(page: number = 1): Promise<ApiResponse<Location>> {
  const response = await fetch(`${BASE_URL}/location/?page=${page}`);

  if (!response.ok) {
    throw new Error(`API Error: ${response.status}`);
  }

  const data: ApiResponse<Location> = await response.json();
  return data;
}

/**
 * Fetches a paginated list of episodes.
 *
 * Example URL: https://rickandmortyapi.com/api/episode/?page=1
 */
export async function getEpisodes(page: number = 1): Promise<ApiResponse<Episode>> {
  const response = await fetch(`${BASE_URL}/episode/?page=${page}`);

  if (!response.ok) {
    throw new Error(`API Error: ${response.status}`);
  }

  const data: ApiResponse<Episode> = await response.json();
  return data;
}
