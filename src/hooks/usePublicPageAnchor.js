import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export function usePublicPageAnchor(ready) {
  const { hash } = useLocation();

  useEffect(() => {
    if (!ready) return;
    if (!hash || hash === '#top') {
      window.scrollTo(0, 0);
      return;
    }
    const anchor = hash.slice(1);
    const target = Array.from(document.querySelectorAll('[id]')).find(
      (element) => element.id === anchor || encodeURIComponent(element.id) === anchor
    );
    target?.scrollIntoView();
  }, [hash, ready]);
}
