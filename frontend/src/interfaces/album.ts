export type Album = {
  id: number;
  artist: string;
  contributors?: string[];
  title: string;
  cover: string;
};

export type AlbumDetails = Album & {
  releaseYear: number;
  originalYear?: number;
  genre: string;
  tracks: {
    id: number;
    title: string;
    artist: string;
  }[];
  library?: Library;
};

export type LibraryAlbum = Album & {
  releaseYear: number;
  originalYear?: number;
  genre: string;
  updatedAt: string;
  albumRating?: number;
  albumReview?: string;
  trackRatings?: Record<number, number>;
};

export type Library = {
  albumRating?: number;
  albumReview?: string;
  trackRatings?: Record<number, number>;
};
