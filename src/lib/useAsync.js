import { useEffect, useRef, useState } from 'react';

// Runs `fn` (returns a promise) when `deps` change and tracks its result.
// `initial`: data that is already available (not undefined), shown at once and not fetched again on first render.
export default function useAsync(fn, deps = [], initial = undefined) {
  const [state, setState] = useState(() =>
    initial !== undefined ? { data: initial, error: null, loading: false } : { data: null, error: null, loading: true }
  );
  const skipFirst = useRef(initial !== undefined);
  useEffect(() => {
    if (skipFirst.current) {
      skipFirst.current = false;
      return undefined;
    }
    let cancelled = false;
    setState({ data: null, error: null, loading: true });
    fn()
      .then((data) => !cancelled && setState({ data, error: null, loading: false }))
      .catch((error) => !cancelled && setState({ data: null, error, loading: false }));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return state;
}
