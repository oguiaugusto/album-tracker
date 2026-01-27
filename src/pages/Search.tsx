import React from 'react';
import { SearchIcon } from 'lucide-react';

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
    </div>
  );
};

export { Search };
