import { useState, useEffect } from 'react';
import { LoadingManager } from '../services/enhancedApi';

function useLoading(): Record<string, boolean>;
function useLoading(key: string): boolean;
function useLoading(key?: string): boolean | Record<string, boolean> {
  const [loadingStates, setLoadingStates] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const loadingManager = LoadingManager.getInstance();
    const unsubscribe = loadingManager.subscribe(setLoadingStates);
    
    return () => {
      unsubscribe();
    };
  }, []);

  if (key) {
    return loadingStates[key] || false;
  }

  return loadingStates;
}

export { useLoading };
