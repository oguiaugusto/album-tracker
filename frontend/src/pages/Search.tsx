import type { AlbumSearch } from '../types/album';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { SearchIcon } from 'lucide-react';
import { AlbumCard } from '../components/AlbumCard';
import { searchAlbums } from '../api/album';
import { Loader } from '../components/Loader';
import { useSearchParams } from 'react-router-dom';
import { Input } from '../components/Input';
import { usePageTitle } from '../hooks/usePageTitle';

const Search: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState('');
  const [lastQuery, setLastQuery] = useState<string | null>(null);

  const [albums, setAlbums] = useState<AlbumSearch[]>([]);
  const [loading, setLoading] = useState(false);

  usePageTitle(lastQuery?.trim() ? `Search: ${lastQuery}` : 'Search');

  const reqId = useRef(0);

  const fetchData = useCallback(
    async (value?: string) => {
      const q = value ?? query;
      setSearchParams({ q: q }, { replace: true });

      const myId = ++reqId.current;
      setLoading(true);

      try {
        const data = await searchAlbums(q);
        if (myId !== reqId.current) return;

        setAlbums(data);
        setLastQuery(q);
      } finally {
        if (myId === reqId.current) setLoading(false);
      }
    },
    [query, setSearchParams],
  );

  useEffect(() => {
    if (searchParams.get('q')?.trim()) {
      fetchData(searchParams.get('q')?.trim());
      setQuery(searchParams.get('q')?.trim() || '');
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const q = query.trim();

    if (!q.length) {
      setAlbums([]);
      setLastQuery(null);
      return;
    }

    if (q.length < 2 || q === lastQuery?.trim()) return;

    const to = setTimeout(() => {
      fetchData();
    }, 400);

    return () => clearTimeout(to);
  }, [fetchData, lastQuery, query]);

  return (
    <div className="space-y-6">
      <Input
        autoFocus
        placeholder="Search any album or artist"
        name="query"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && query.trim().length) fetchData();
        }}
        leftElement={<SearchIcon />}
      />
      {loading ? (
        <div className="w-full flex justify-center my-10">
          <Loader />
        </div>
      ) : null}
      {!loading && !albums.length && lastQuery !== null ? (
        <div className="w-full flex justify-center my-10">
          <p className="text-md text-zinc-200">No Results</p>
        </div>
      ) : null}
      {!loading && albums.length ? (
        <div className="grid gap-6 grid-cols-[repeat(auto-fill,minmax(160px,1fr))] sm:grid-cols-[repeat(auto-fill,minmax(180px,1fr))]">
          {albums.map((x) => (
            <AlbumCard key={`album-${x.id}`} album={x} />
          ))}
        </div>
      ) : null}
    </div>
  );
};

export { Search };
