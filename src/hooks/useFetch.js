import { useState, useEffect, useCallback } from 'react';
import logger from '../middleware/logger';

const useFetch = (asyncFn, immediate = true) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const execute = useCallback(
    async (...args) => {
      setLoading(true);
      setError(null);

      try {
        logger.debug('hook', 'execute', { fn: asyncFn.name });
        const result = await asyncFn(...args);
        setData(result);
        logger.info('hook', 'success', { fn: asyncFn.name });
        return result;
      } catch (err) {
        const message = err.message || 'Something went wrong';
        setError(message);
        logger.error('hook', 'failed', { fn: asyncFn.name, message });
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [asyncFn]
  );

  useEffect(() => {
    if (immediate) {
      execute();
    }
  }, [execute, immediate]);

  return { data, setData, loading, error, refetch: execute };
};

export default useFetch;
