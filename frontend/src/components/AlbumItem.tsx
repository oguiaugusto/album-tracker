import type { AlbumPublic } from '../types/album';
import React from 'react';
import { Link } from 'react-router-dom';
import { MessageSquareIcon, StarIcon } from 'lucide-react';

type Props = {
  album: AlbumPublic;
};

const AlbumItem: React.FC<Props> = ({ album }) => {
  const displayYear = album.originalYear ?? album.releaseYear;

  return (
    <Link to={`/album/${album.id}`}>
      <div className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-zinc-800/60 transition">
        <div className="w-12 h-12 shrink-0 rounded-md overflow-hidden bg-zinc-800">
          <img
            src={album.cover}
            alt={`${album.title} Cover`}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p
              className="text-sm font-semibold text-zinc-100 truncate"
              title={album.title}
            >
              {album.title}
            </p>
          </div>
          <p className="text-xs text-zinc-400 truncate">{album.artist}</p>
          <div className="mt-0.5 flex items-center gap-1 text-[11px] text-zinc-400">
            <span className="shrink-0 tabular-nums">{displayYear ?? '—'}</span>
            <span className="text-[7px]">•</span>
            <span className="truncate">{album.genre}</span>
          </div>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {album.library?.albumReview?.trim() ? (
            <MessageSquareIcon
              size={12}
              className="hidden sm:block text-zinc-500 fill-zinc-500"
            />
          ) : null}
          <div className="flex items-center gap-1">
            <StarIcon size={12} className="text-yellow-600 fill-yellow-600" />
            <span className="text-[11px] tabular-nums text-zinc-300">
              {album.library?.albumRating
                ? (album.library?.albumRating / 2).toFixed(1)
                : '—'}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export { AlbumItem };
