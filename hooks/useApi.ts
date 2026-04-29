/**
 * useApi — A custom React hook for fetching data from an API.
 *
 * HOW IT WORKS:
 * 1. When the component mounts (or when `deps` change), useEffect runs the fetch function
 * 2. While fetching, `loading` is true — use this to show a spinner
 * 3. When done, `data` contains the response — use this to render your UI
 * 4. If something goes wrong, `error` has the error message
 * 5. Call `refetch()` to manually re-run the fetch (e.g. pull-to-refresh)
 *
 * USAGE EXAMPLE:
 *   const { data, loading, error } = useApi(() => getCharacters(1), []);
 */

import { useState, useEffect, useCallback } from 'react';

interface UseApiResult<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useApi<T>(
  fetchFn: () => Promise<T>,
  deps: React.DependencyList = []
): UseApiResult<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await fetchFn();
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
}
