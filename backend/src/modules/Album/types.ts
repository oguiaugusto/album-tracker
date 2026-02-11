export * from '../../../../shared/types/album';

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
