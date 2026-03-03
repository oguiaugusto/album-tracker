import { useEffect } from 'react';

function usePageTitle(title?: string | null) {
  useEffect(() => {
    const prev = document.title;
    document.title = title ? `${title} | Album Tracker` : 'Album Tracker';

    return () => {
      document.title = prev;
    };
  }, [title]);
}

export { usePageTitle };
