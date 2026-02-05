import { useCallback, useEffect, useRef, useState } from 'react';
import type { AlbumDetails, LibraryAlbum } from '../interfaces/album';

const STORAGE_KEY = 'library';
const SAVE_DEBOUNCE = 600;

function loadLibrary(): Record<number, LibraryAlbum> {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');
  } catch {
    return {};
  }
}

function useLibrary() {
  const [items, setItems] =
    useState<Record<number, LibraryAlbum>>(loadLibrary());
  const saveTimeout = useRef<number | null>(null);

  const persist = useCallback((data: typeof items) => {
    if (saveTimeout.current) clearTimeout(saveTimeout.current);

    saveTimeout.current = setTimeout(() => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }, SAVE_DEBOUNCE);
  }, []);

  useEffect(() => {
    persist(items);
  }, [items, persist]);

  const getAlbumBase = (
    album: AlbumDetails,
  ): Omit<LibraryAlbum, 'albumRating' | 'albumReview' | 'trackRatings'> => {
    return {
      id: album.id,
      artist: album.artist,
      title: album.title,
      cover: album.cover,
      releaseYear: album.releaseYear,
      genre: album.genre,
      updatedAt: new Date().toISOString(),
    };
  };

  const upsertAlbumReview = useCallback(
    (album: AlbumDetails, rating?: number, review?: string) => {
      setItems((p) => {
        const now = new Date().toISOString();
        const existing = p[album.id];

        const base = existing ?? getAlbumBase(album);

        return {
          ...p,
          [album.id]: {
            ...base,
            albumRating: rating,
            albumReview: review,
            updatedAt: now,
          },
        };
      });
    },
    [],
  );

  const upsertTrackRating = useCallback(
    (album: AlbumDetails, trackId: number, rating: number) => {
      setItems((p) => {
        const now = new Date().toISOString();
        const existing = p[album.id];

        const base = existing ?? getAlbumBase(album);

        return {
          ...p,
          [album.id]: {
            ...base,
            trackRatings: {
              ...(existing.trackRatings ?? {}),
              [trackId]: rating,
            },
            updatedAt: now,
          },
        };
      });
    },
    [],
  );

  return {
    items: Object.values(items),
    getAlbumById: (id: number) => items[id],
    upsertAlbumReview,
    upsertTrackRating,
  };
}

export { useLibrary };
