import type { Album } from '../interfaces/album';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { SearchIcon } from 'lucide-react';
import { AlbumCard } from '../components/AlbumCard';
import { searchAlbums } from '../api/deezer';
import { Loader } from '../components/Loader';
import { useSearchParams } from 'react-router-dom';

const Search: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState('');
  const [lastQuery, setLastQuery] = useState<string | null>(null);

  const [albums, setAlbums] = useState<Album[]>([]);
  const [loading, setLoading] = useState(false);

  const reqId = useRef(0);

  const fetchData = useCallback(
    async (value?: string) => {
      const q = value ?? query;

      const myId = ++reqId.current;
      setLoading(true);

      try {
        const data = await searchAlbums(q);
        if (myId !== reqId.current) return;

        setAlbums(data);
        setLastQuery(q);
        setSearchParams({ q: q });
      } finally {
        if (myId === reqId.current) setLoading(false);
      }
    },
    [query, setSearchParams],
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
  };

  const handleClick = async () => {
    await fetchData();
  };

  const handleKeyDown = async (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      fetchData();
    }
  };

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
    }, 800);

    return () => clearTimeout(to);
  }, [fetchData, lastQuery, query]);

  return (
    <div className="space-y-6">
      <div className="relative">
        <input
          className="w-full px-4 py-3 pr-12 text-zinc-100 border rounded-lg border-zinc-800 bg-zinc-950/40 focus:shadow-sm focus:shadow-zinc-800 outline-none"
          placeholder="Search any album or artist"
          value={query}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
        />
        <button
          className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-300/90 hover:text-zinc-300 cursor-pointer"
          onClick={handleClick}
        >
          <SearchIcon />
        </button>
      </div>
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
