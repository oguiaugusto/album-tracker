import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  LayoutGridIcon,
  MenuIcon,
  MessageSquareIcon,
  MoveDown,
  MoveUp,
  SearchIcon,
  StarIcon,
} from 'lucide-react';
import { Loader } from '../components/Loader';
import { Input } from '../components/Input';
import { AlbumCard } from '../components/AlbumCard';
import { AlbumItem } from '../components/AlbumItem';
import { Link, useSearchParams } from 'react-router-dom';
import type { AlbumPublic } from '../types/album';
import { listLibrary } from '../api/library';
import { usePageTitle } from '../hooks/usePageTitle';

type SortField = keyof typeof SORT_FIELDS;
type ViewMode = 'grid' | 'list';

const SORT_FIELDS: Record<string, string> = {
  artist: 'Artist',
  title: 'Title',
  genre: 'Genre',
  releaseYear: 'Release Year',
  albumRating: 'Album Rating',
  updatedAt: 'Last Rated',
};

const SORT_FIELD_EXPECTED_ORDER: Record<SortField, 'asc' | 'desc'> = {
  artist: 'asc',
  title: 'asc',
  genre: 'asc',
  releaseYear: 'asc',
  albumRating: 'desc',
  updatedAt: 'desc',
};

const Library: React.FC = () => {
  usePageTitle('Library');
  const [searchParams, setSearchParams] = useSearchParams();

  const getInitialParam = (
    key: string,
    defaultValue: string,
    enforce?: string[],
  ) => {
    const value = searchParams.get(key) ?? defaultValue;

    if (enforce) {
      return enforce.includes(value) ? defaultValue : value;
    }

    return value;
  };

  const [albums, setAlbums] = useState<AlbumPublic[]>([]);

  const [loading, setLoading] = useState(true);

  const [query, setQuery] = useState(getInitialParam('q', ''));
  const [sortBy, setSortBy] = useState(
    getInitialParam(
      'sortBy',
      'updatedAt',
      Object.values(SORT_FIELDS),
    ) as SortField,
  );
  const [reverse, setReverse] = useState(
    getInitialParam('order', 'desc') === 'desc',
  );
  const [viewMode, setViewMode] = useState(
    getInitialParam('view', 'grid') as ViewMode,
  );

  const [debouncedQuery, setDebouncedQuery] = useState(query);

  const reqId = useRef(0);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const myId = ++reqId.current;

    try {
      const data = await listLibrary({
        q: debouncedQuery,
        order: reverse ? 'desc' : 'asc',
        sortBy,
      });

      if (myId !== reqId.current) return;
      setAlbums(data);
    } finally {
      if (myId === reqId.current) setLoading(false);
    }
  }, [debouncedQuery, reverse, sortBy]);

  useEffect(() => {
    const next = new URLSearchParams();

    console.log('triggered');

    if (debouncedQuery.trim()) next.set('q', debouncedQuery.trim());
    next.set('sortBy', String(sortBy) || 'updatedAt');
    next.set('order', reverse ? 'desc' : 'asc');

    setSearchParams(next, { replace: true });
    fetchData();
  }, [debouncedQuery, fetchData, reverse, setSearchParams, sortBy]);

  useEffect(() => {
    const to = setTimeout(() => setDebouncedQuery(query), 400);
    return () => clearTimeout(to);
  }, [query]);

  const viewClasses: [string, string] = [
    'bg-zinc-800 focus:shadow-sm focus:shadow-zinc-800 outline-none',
    'fill-zinc-100 text-zinc-100',
  ];
  const selectedViewClasses: [string, string] = [
    'bg-zinc-300 focus:shadow-sm focus:shadow-zinc-500 outline-none',
    'fill-zinc-900 text-zinc-900',
  ];

  const viewButtonClass = (
    name: typeof viewMode,
    index: 0 | 1,
    addClass?: string,
  ) => {
    let classStr =
      name === viewMode ? selectedViewClasses[index] : viewClasses[index];
    if (addClass) classStr += ` ${addClass}`;

    return classStr;
  };

  const renderAlbumGrid = () => {
    if (loading || !albums.length) return null;

    return (
      <div className="grid gap-6 grid-cols-[repeat(auto-fill,minmax(160px,1fr))] sm:grid-cols-[repeat(auto-fill,minmax(180px,1fr))]">
        {albums.map((x) => (
          <AlbumCard
            key={`album-${x.id}`}
            album={x}
            addRow={
              <div className="mt-1 flex items-center justify-between text-[11px] text-zinc-400">
                <div className="flex min-w-0 flex-1 items-center gap-1">
                  <span className="shrink-0 truncate">
                    {x.originalYear ?? x.releaseYear ?? '—'}
                  </span>
                  <span className="shrink-0 text-[7px]">•</span>
                  <span className="min-w-0 truncate">{x.genre}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="flex items-center gap-1">
                    <StarIcon
                      size={12}
                      className={`mt-[-2.5px] ${
                        x.library?.albumIsFavorite
                          ? 'text-yellow-300 fill-yellow-300 drop-shadow-[0_0_8px_rgba(250,204,21,0.45)] animate-[favPulse_2.8s_ease-in-out_infinite]'
                          : 'text-zinc-300 fill-zinc-300 transition-opacity drop-shadow-[0_0_2px_rgba(255,255,255,0.2)]'
                      }`}
                    />
                    <span
                      className={`tabular-nums ${
                        x.library?.albumIsFavorite
                          ? 'text-yellow-300'
                          : 'text-zinc-300'
                      }`}
                    >
                      {x.library?.albumRating
                        ? (x.library?.albumRating / 2).toFixed(1)
                        : '—'}
                    </span>
                  </span>

                  {x.library?.albumReview?.trim() ? (
                    <MessageSquareIcon
                      size={12}
                      className="text-zinc-500 fill-zinc-500"
                    />
                  ) : null}
                </div>
              </div>
            }
          />
        ))}
      </div>
    );
  };

  const renderAlbumList = () => {
    if (loading || !albums.length) return null;

    return (
      <div className="flex flex-col">
        {albums.map((x) => (
          <AlbumItem key={`album-${x.id}`} album={x} />
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="w-full flex flex-wrap md:grid md:grid-cols-[fit-content(100px)_250px_1fr] gap-3">
        <div className="flex items-center">
          <div
            className="flex items-center w-fit h-fit rounded-[10px]"
            role="group"
          >
            <button
              type="button"
              title="View as grid"
              aria-pressed={viewMode === 'grid'}
              onClick={() => setViewMode('grid')}
              className={viewButtonClass(
                'grid',
                0,
                'h-fit p-2 rounded-l-[10px] focus:shadow-sm focus:shadow-zinc-800 outline-none',
              )}
            >
              <LayoutGridIcon
                size={20}
                strokeWidth={1}
                className={viewButtonClass('grid', 1)}
              />
            </button>
            <button
              type="button"
              title="View as list"
              aria-pressed={viewMode === 'list'}
              onClick={() => setViewMode('list')}
              className={viewButtonClass(
                'list',
                0,
                'h-fit p-2 rounded-r-[10px]',
              )}
            >
              <MenuIcon
                size={20}
                strokeWidth={3.8}
                className={viewButtonClass('list', 1)}
              />
            </button>
          </div>
        </div>
        <div className="flex items-center grow gap-2">
          <select
            className="w-full px-4 py-3 text-zinc-100 border-r-16 border-transparent rounded-lg outline outline-zinc-800 bg-zinc-950/40 focus:shadow-sm focus:shadow-zinc-800"
            value={sortBy}
            onChange={(e) => {
              const field = e.target.value as keyof typeof SORT_FIELDS;
              const order = SORT_FIELD_EXPECTED_ORDER[field];

              setSortBy(field);
              setReverse(order === 'desc');
            }}
          >
            <option value="" disabled className="bg-zinc-800">
              Sort by...
            </option>
            {Object.entries(SORT_FIELDS).map(([value, label]) => (
              <option
                key={`sort-option-${value}`}
                value={value}
                className="bg-zinc-800"
              >
                {label}
              </option>
            ))}
          </select>
          <button
            type="button"
            title={`Order: ${reverse ? 'Descending' : 'Ascending'}`}
            className="p-1 rounded-full bg-zinc-800/60 hover:bg-zinc-700/60 ring-1 ring-zinc-800 focus:ring focus:ring-zinc-700/90 transition outline-none w-[36px] h-[36px]"
            onClick={() => setReverse((p) => !p)}
          >
            <div className="flex text-zinc-100">
              <MoveUp
                size={20}
                className={`text-zinc-${reverse ? '500' : '100'} transition-colors me-[-5px]`}
              />
              <MoveDown
                size={20}
                className={`text-zinc-${reverse ? '100' : '500'} transition-colors ms-[-5px]`}
              />
            </div>
          </button>
        </div>
        <div className="basis-full">
          <Input
            name="query"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by albums or artists"
            leftElement={<SearchIcon />}
          />
        </div>
      </div>
      {viewMode === 'grid' ? renderAlbumGrid() : renderAlbumList()}
      {!loading && !albums.length ? (
        <div className="w-full flex flex-col items-center my-10">
          <p>You haven't added any albums yet.</p>
          <Link
            to="/search"
            className="text-sky-400 hover:underline hover:underline-offset-5 active:text-sky-500"
          >
            Start exploring
          </Link>
        </div>
      ) : null}
      {loading ? (
        <div className="w-full flex justify-center my-10">
          <Loader />
        </div>
      ) : null}
    </div>
  );
};

export { Library };
