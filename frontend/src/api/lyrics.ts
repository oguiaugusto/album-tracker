import { api } from '.';
import { handleToastError } from '../utils/handleToastError';

const SEARCH_ENDPOINT = '/lyrics/search';

type SearchLyrics = {
  albumId: number;
  trackId: number;
  artist: string;
  track: string;
};

async function searchLyrics(data: SearchLyrics) {
  try {
    const res = await api.post<{ lyrics: string }>(SEARCH_ENDPOINT, data);

    return res.data;
  } catch (err: any) {
    handleToastError(err, 'Error fetching lyrics');
    return null;
  }
}

export { searchLyrics };
