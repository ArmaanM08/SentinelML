import { useEffect, useState } from 'react';

import { getHealth, type HealthResponse } from '../services/api';

type UseHealthState = {
  data: HealthResponse | null;
  isLoading: boolean;
  error: string | null;
};

export function useHealth(): UseHealthState {
  const [state, setState] = useState<UseHealthState>({
    data: null,
    isLoading: true,
    error: null,
  });

  useEffect(() => {
    let isMounted = true;

    getHealth()
      .then((data) => {
        if (isMounted) {
          setState({ data, isLoading: false, error: null });
        }
      })
      .catch((error: unknown) => {
        if (isMounted) {
          setState({
            data: null,
            isLoading: false,
            error: error instanceof Error ? error.message : 'Unknown error',
          });
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return state;
}
