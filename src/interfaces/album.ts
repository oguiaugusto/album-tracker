export type Album = {
  id: number;
  artist: string;
  title: string;
  cover: string;
};

export type AlbumDetails = Album & {
  releaseYear: number;
  genre: string;
  tracks: {
    id: number;
    title: string;
    artist: string;
  }[];
};
