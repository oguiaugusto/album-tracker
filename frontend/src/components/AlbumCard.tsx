import React from 'react';
import type { AlbumSearch } from '../types/album';
import { Link } from 'react-router-dom';

type Props = {
  album: AlbumSearch;
  addRow?: React.ReactNode;
};

const AlbumCard: React.FC<Props> = ({ album, addRow = null }) => {
  return (
    <Link to={`/album/${album.id}`}>
      <div className="w-full max-w-[220px] m-auto overflow-hidden rounded-xl bg-zinc-800/60 ring-1 ring-zinc-800 hover:bg-zinc-800/90 transition cursor-pointer">
        {album.cover ? (
          <img src={album.cover} alt={`${album.title} Cover`} loading="lazy" />
        ) : (
          <div className="aspect-square bg-zinc-700" />
        )}
        <div className="p-3">
          <p
            className="text-sm font-semibold text-zinc-100 truncate"
            title={album.title}
          >
            {album.title}
          </p>
          <p className="mt-auto pt-1 text-xs text-zinc-300 truncate">
            {album.artist}
          </p>
          {addRow}
        </div>
      </div>
    </Link>
  );
};

export { AlbumCard };
