import { useState, useCallback, useRef } from 'react';

const useApiCall = (apiFunction, options = {}) => {
  const [state, setState] = useState({
    data: null,
    loading: false,
    error: null
  });

  const abortControllerRef = useRef(null);
  const { 
    debounceMs = 0,
    retryAttempts = 3,
    retryDelay = 1000
  } = options;

  const execute = useCallback(async (...args) => {
    // Cancel previous request if still pending
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Create new abort controller
    abortControllerRef.current = new AbortController();

    setState(prev => ({ ...prev, loading: true, error: null }));

    let lastError = null;
    
    for (let attempt = 0; attempt <= retryAttempts; attempt++) {
      try {
        const data = await apiFunction(...args, {
          signal: abortControllerRef.current.signal
        });
        
        setState({ data, loading: false, error: null });
        return data;
      } catch (error) {
        lastError = error;
        
        // Don't retry if request was aborted
        if (error.name === 'AbortError') {
          return;
        }

        // Don't retry on client errors (4xx)
        if (error.status >= 400 && error.status < 500) {
          break;
        }

        // Wait before retry (except on last attempt)
        if (attempt < retryAttempts) {
          await new Promise(resolve => setTimeout(resolve, retryDelay * (attempt + 1)));
        }
      }
    }

    setState(prev => ({ 
      ...prev, 
      loading: false, 
      error: lastError 
    }));
    
    throw lastError;
  }, [apiFunction, retryAttempts, retryDelay]);

  const debouncedExecute = useCallback((...args) => {
    if (debounceMs > 0) {
      const timeoutId = setTimeout(() => execute(...args), debounceMs);
      return () => clearTimeout(timeoutId);
    }
    return execute(...args);
  }, [execute, debounceMs]);

  const reset = useCallback(() => {
    setState({ data: null, loading: false, error: null });
  }, []);

  return {
    ...state,
    execute: debounceMs > 0 ? debouncedExecute : execute,
    reset
  };
};

export default useApiCall;
