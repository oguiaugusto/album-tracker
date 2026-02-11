export type AlbumDTO = {
  id: number;
  title: string;
  artist: string;
  contributors: string[];
  cover: string;
  genre?: string;
  releaseYear: number;
  originalYear?: number;
  tracks: {
    id: number;
    title: string;
    artist: string;
  }[];
};
