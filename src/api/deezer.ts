import axios from 'axios';
import type { Album } from '../interfaces/album';

type AlbumResponse = {
  data: {
    id: string;
    title: string;
    cover_big: string;
    artist: {
      id: string;
      name: string;
    };
  }[];
};

const PROXY_URL = 'https://proxy.corsfix.com/?';
const API_URL = 'https://api.deezer.com/search/album?q={QUERY}';

async function searchAlbums(query: string): Promise<Album[]> {
  try {
    const { data } = await axios.get<AlbumResponse>(
      PROXY_URL + API_URL.replace('{QUERY}', query),
    );

    return data.data.map((x) => ({
      id: x.id,
      title: x.title,
      artist: x.artist.name,
      cover: x.cover_big,
    }));
  } catch (_) {
    return [];
  }
}

export { searchAlbums };
