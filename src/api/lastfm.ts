import axios from 'axios';
import type { Album } from '../interfaces/album';

type AlbumResponse = {
  results: {
    albummatches: {
      album: {
        name: string;
        artist: string;
        image: { '#text': string; size: string }[];
      }[];
    };
  };
};

const API_KEY = import.meta.env.VITE_API_KEY;
const API_URL = `https://ws.audioscrobbler.com/2.0/?method=album.search&album={QUERY}&api_key=${API_KEY}&format=json`;

async function searchAlbums(query: string): Promise<Album[]> {
  try {
    const { data } = await axios.get<AlbumResponse>(
      API_URL.replace('{QUERY}', query),
    );

    return data.results.albummatches.album.map((x) => ({
      name: x.name,
      artist: x.artist,
      cover: x.image?.[x.image.length - 1]?.['#text'],
    }));
  } catch (_) {
    return [];
  }
}

export { searchAlbums };
