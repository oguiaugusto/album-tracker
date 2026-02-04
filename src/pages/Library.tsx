import React, { useState } from 'react';
import {
  ArrowUpDownIcon,
  LayoutGridIcon,
  MenuIcon,
  SearchIcon,
} from 'lucide-react';
import { Loader } from '../components/Loader';
import { Input } from '../components/Input';

const SORT_FIELDS = {
  artist: 'Artist',
  title: 'Title',
  genre: 'Genre',
  releaseYear: 'Year',
  albumRating: 'Album Rating',
  updatedAt: 'Last Rated',
};

const Library: React.FC = () => {
  const [loading, setLoading] = useState(false);

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortField, setSortField] =
    useState<keyof typeof SORT_FIELDS>('artist');
  const [reverse, setReverse] = useState(false);

  const [query, setQuery] = useState('');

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
            value={sortField}
            onChange={(e) =>
              setSortField(e.target.value as keyof typeof SORT_FIELDS)
            }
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
            title="Reverse"
            className="p-2 rounded-full bg-zinc-800/60 hover:bg-zinc-700/60 ring-1 ring-zinc-800 focus:ring focus:ring-zinc-700/90 transition outline-none"
            onClick={() => setReverse((p) => !p)}
          >
            <ArrowUpDownIcon
              size={20}
              className={`text-zinc-100 transition-transform ${reverse ? 'rotate-180' : ''}`}
            />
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
      {loading ? (
        <div className="w-full flex justify-center my-10">
          <Loader />
        </div>
      ) : null}
    </div>
  );
};

export { Library };
