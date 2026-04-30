export * from '../../../../shared/types/lyrics';

type GeniusLyricsResponse = {
  response: {
    hits: {
      type: string;
      result: {
        primary_artist_names: string;
        title: string;
        url: string;
      };
    }[];
  };
};

export { GeniusLyricsResponse };
