import { SearchIcon } from 'lucide-react';
import React from 'react';

const Search: React.FC = () => {
  return (
    <div>
      <div>
        <div className="relative">
          <input
            className="w-full px-4 py-3 text-zinc-100 border rounded-lg border-zinc-800 focus:shadow-sm focus:shadow-zinc-800 outline-none"
            placeholder="Search any album or artist"
          />
          <div className="absolute top-1/2 transform -translate-1/2 right-0 text-zinc-300">
            <SearchIcon />
          </div>
        </div>
      </div>
    </div>
  );
};

export { Search };
