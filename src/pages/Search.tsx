import React from 'react';
import { SearchIcon } from 'lucide-react';
import { AlbumCard } from '../components/AlbumCard';
import type { Album } from '../interfaces/album';

const mockAlbums: Album[] = [
  {
    name: 'Abbey Road (2019 Mix)',
    artist: 'The Beatles',
    cover:
      'https://lastfm.freetls.fastly.net/i/u/300x300/63b409208d727e1b55207c6e71059c83.png',
  },
  {
    name: 'Absolution',
    artist: 'Muse',
    cover:
      'https://lastfm.freetls.fastly.net/i/u/300x300/32ec91c5d9ac38c57aeaabb3af3b7a83.png',
  },
  {
    name: 'Is This It',
    artist: 'The Strokes',
    cover:
      'https://lastfm.freetls.fastly.net/i/u/300x300/80f256e56b1043cdbb99da3ac4dd69a0.png',
  },
  {
    name: 'Long Gone Before Daylight (Remastered)',
    artist: 'The Cardigans',
    cover:
      'https://lastfm.freetls.fastly.net/i/u/300x300/e99d25de8e438e7dd694248a4656f5cf.png',
  },
];

const Search: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="relative">
        <input
          className="w-full px-4 py-3 pr-12 text-zinc-100 border rounded-lg border-zinc-800 bg-zinc-950/40 focus:shadow-sm focus:shadow-zinc-800 outline-none"
          placeholder="Search any album or artist"
        />
        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-300">
          <SearchIcon />
        </div>
      </div>
      <div className="grid gap-6 justify-items-center grid-cols-[repeat(auto-fill,minmax(160px,1fr))] sm:grid-cols-[repeat(auto-fill,minmax(180px,1fr))]">
        {mockAlbums.map((x, i) => (
          <AlbumCard key={`album-${i}`} album={x} />
        ))}
      </div>
    </div>
  );
};

export { Search };
