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

export type DeezerAlbumResponse = {
  id: number;
  title: string;
  cover_big: string;
  release_date: string;
  artist: {
    id: number;
    name: string;
  };
  contributors: {
    id: number;
    name: string;
  }[];
  genres: {
    data: { id: number; name: string }[];
  };
  tracks: {
    data: {
      id: number;
      title: string;
      artist: { id: number; name: string };
    }[];
  };
};

export type DeezerSearchResponse = {
  data: DeezerAlbumResponse[];
};
