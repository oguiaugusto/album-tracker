import { api } from '.';
import { handleToastError } from '../utils/handleToastError';

const SEARCH_ENDPOINT = '/lyrics';

async function searchLyrics(artist: string, title: string) {
  try {
    const endpoint = `${SEARCH_ENDPOINT}/${artist}/${title}`;
    const { data } = await api.get<{ lyrics: string }>(endpoint);

    return data;
  } catch (err: any) {
    handleToastError(err, 'Error fetching lyrics');
    return null;
  }
}

export { searchLyrics };
