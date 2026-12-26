import { useEffect, useState } from 'react';

function parse() {
  const [, page = '', raw = ''] = location.hash.split('/');
  try {
    return { page, id: decodeURIComponent(raw) };
  } catch {
    return { page, id: raw };
  }
}

// "#/track/some-id" becomes { page: 'track', id: 'some-id' }.
export function useHashRoute() {
  const [route, setRoute] = useState(parse);
  useEffect(() => {
    const onChange = () => { setRoute(parse()); scrollTo(0, 0); };
    addEventListener('hashchange', onChange);
    return () => removeEventListener('hashchange', onChange);
  }, []);
  return route;
}
