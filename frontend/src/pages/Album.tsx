import type { AlbumPublic } from '../types/album';
import type { Library } from '../types/library';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { findAlbum } from '../api/album';
import { Loader } from '../components/Loader';
import { RatingStars } from '../components/RatingStars';
import { ReviewDialog } from '../components/ReviewDialog';
import { LyricsDialog } from '../components/LyricsDialog';
import { removeLibrary, upsertLibrary } from '../api/library';
import { usePageTitle } from '../hooks/usePageTitle';
import { normalizeTrackRatings } from '../utils/normalizeTrackRatings';

type TrackRatings = NonNullable<Library['trackRatings']>;

const Album: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [album, setAlbum] = useState<AlbumPublic | null>(null);

  const [albumReview, setAlbumReview] = useState('');
  const [albumRating, setAlbumRating] = useState(0);
  const [albumIsFavorite, setAlbumIsFavorite] = useState(false);
  const [trackRatings, setTrackRatings] = useState<TrackRatings>({});

  usePageTitle(album ? `${album.title} – ${album.artist}` : null);

  const saveTimeout = useRef<number | null>(null);

  const fetchData = useCallback(async () => {
    if (!id) {
      navigate('/not-found');
      return;
    }

    const data = await findAlbum(id!);

    if (!data) {
      navigate('/not-found');
      return;
    }

    setAlbum({ ...data });
    setTrackRatings(
      Object.fromEntries(
        (data.tracks || []).map((x) => [
          x.id,
          { rating: 0, isFavorite: false },
        ]),
      ),
    );

    if (data?.library?.albumRating) {
      setAlbumRating(data?.library?.albumRating);
    }
    if (data?.library?.albumIsFavorite) {
      setAlbumIsFavorite(data?.library?.albumIsFavorite);
    }
    if (data?.library?.albumReview) {
      setAlbumReview(data?.library?.albumReview);
    }
    if (data?.library?.trackRatings) {
      setTrackRatings(normalizeTrackRatings(data?.library?.trackRatings));
    }

    setLoading(false);
  }, [id, navigate]);

  const saveLibrary = useCallback(
    (next: {
      albumRating: number;
      albumIsFavorite: boolean;
      albumReview: string;
      trackRatings: TrackRatings;
    }) => {
      if (!album) return;

      if (saveTimeout.current) clearTimeout(saveTimeout.current);

      saveTimeout.current = window.setTimeout(() => {
        const reviewEmpty = !next.albumReview?.trim();
        const allTracksZero = Object.values(next.trackRatings).every(
          (v) => v.rating === 0,
        );

        if (next.albumRating === 0 && reviewEmpty && allTracksZero) {
          removeLibrary(album.id);
        } else {
          upsertLibrary(next, album);
        }
      }, 800);
    },
    [album],
  );

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading || !album) {
    return (
      <div className="w-full my-10">
        <Loader />
      </div>
    );
  }

  const displayArtist =
    album.contributors?.length && album.contributors.includes(album.artist)
      ? album.contributors.join(' • ')
      : album.artist;
  const displayYear = album.originalYear ?? album.releaseYear;

  return (
    <div className="py-6">
      <div className="grid gap-8 lg:grid-cols-[320px_1fr] lg:items-start">
        <div className="flex flex-col items-center lg:items-start lg:sticky lg:top-6">
          <div className="w-full max-w-[280px] md:max-w-[360px]">
            <div className="aspect-square overflow-hidden rounded-xl ring-1 ring-zinc-800 bg-zinc-900">
              <img
                src={album.cover}
                alt={`${album.title} cover`}
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </div>
            <p className="mt-3 text-xs text-zinc-500 text-center lg:text-left">
              {album.genre} • {displayYear}
            </p>
            <p className="mt-2 text-xl font-bold text-zinc-100 text-center lg:text-left line-clamp-2">
              {album.title}
            </p>
            <p className="mt-1 text-sm text-zinc-400 text-center lg:text-left">
              {displayArtist}
            </p>
            <div className="mt-4 w-full flex items-center justify-center lg:justify-start gap-2">
              <ReviewDialog
                value={albumReview}
                onSave={(x) => {
                  setAlbumReview(x);
                  saveLibrary({
                    albumRating,
                    albumIsFavorite,
                    albumReview: x,
                    trackRatings,
                  });
                }}
              />
              <div>
                <RatingStars
                  value={{ rating: albumRating, isFavorite: albumIsFavorite }}
                  onChange={(x) => {
                    setAlbumRating(x.rating);
                    setAlbumIsFavorite(x.isFavorite);
                    saveLibrary({
                      albumRating: x.rating,
                      albumIsFavorite: x.isFavorite,
                      albumReview,
                      trackRatings,
                    });
                  }}
                />
              </div>
            </div>
          </div>
        </div>
        <div className="w-full">
          <div className="rounded-xl overflow-hidden">
            {(album.tracks || []).map((x, i) => (
              <div
                key={x.id}
                className="grid grid-cols-[36px_1fr_auto_24px] items-center gap-3 px-2 [@media(width>=480px)]:px-4 py-3 border-b border-zinc-800 last:border-b-0 hover:bg-zinc-900/40"
              >
                <div className="text-center text-xs text-zinc-500 tabular-nums">
                  {i + 1}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-zinc-100 truncate">
                    {x.title}
                  </div>
                  <div className="text-xs text-zinc-400 truncate">
                    {x.artist}
                  </div>
                </div>
                <div className="shrink-0 text-xs text-zinc-400">
                  <RatingStars
                    value={trackRatings[x.id]}
                    size={20}
                    onChange={(next) => {
                      setTrackRatings((prev) => {
                        const nextMap = { ...prev, [x.id]: next };
                        saveLibrary({
                          albumRating,
                          albumIsFavorite,
                          albumReview,
                          trackRatings: nextMap,
                        });
                        return nextMap;
                      });
                    }}
                  />
                </div>
                <LyricsDialog
                  albumId={Number(id)}
                  trackId={x.id}
                  artist={x.artist}
                  track={x.title}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export { Album };
