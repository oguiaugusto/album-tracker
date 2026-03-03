import type { Library } from './library';

export type AlbumPublic = {
  id: number;
  artist: string;
  contributors?: string[];
  title: string;
  cover: string;
  releaseYear: number;
  originalYear?: number | null;
  genre: string;
  tracks?: {
    id: number;
    title: string;
    artist: string;
  }[];
  library?: Library;
};

export type AlbumSearch = Pick<AlbumPublic, 'id' | 'artist' | 'title' | 'cover'>;

export type AlbumDTO = Omit<AlbumPublic, 'library' | 'tracks' | 'updatedAt'> & {
  tracks: NonNullable<AlbumPublic['tracks']>
};
