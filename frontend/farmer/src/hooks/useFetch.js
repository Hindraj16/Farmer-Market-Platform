import { useState, useEffect, useCallback } from 'react';

const useFetch = (url, options = {}) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Stringify options to prevent infinite render loops caused by object reference changes
  const optionsString = JSON.stringify(options);

  const fetchData = useCallback(async (abortController) => {
    if (!url) return;

    setLoading(true);
    setError(null);

    const parsedOptions = optionsString ? JSON.parse(optionsString) : {};

    try {
      const response = await fetch(url, {
        ...parsedOptions,
        signal: abortController?.signal,
        headers: {
          'Content-Type': 'application/json',
          ...parsedOptions.headers,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP Error! Status: ${response.status}`);
      }

      const result = await response.json();
      setData(result);
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(err.message || 'Something went wrong');
      }
    } finally {
      setLoading(false);
    }
  }, [url, optionsString]); // Included optionsString safely

  useEffect(() => {
    const controller = new AbortController();
    fetchData(controller);

    return () => controller.abort();
  }, [fetchData]);

  const refetch = () => {
    const controller = new AbortController();
    fetchData(controller);
  };

  return { data, loading, error, refetch };
};

export default useFetch;