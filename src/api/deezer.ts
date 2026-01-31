import axios from 'axios';
import type { Album, AlbumDetails } from '../interfaces/album';

type AlbumResponse = {
  id: number;
  title: string;
  cover_big: string;
  release_date: string;
  artist: {
    id: number;
    name: string;
  };
  genres: {
    data: {
      id: number;
      name: string;
    }[];
  };
  tracks: {
    data: {
      id: number;
      title: string;
      artist: {
        id: number;
        name: string
      };
    }[];
  };
};

type SearchResponse = {
  data: AlbumResponse[];
};

const PROXY_URL = 'https://proxy.corsfix.com/?';
const API_URL = 'https://api.deezer.com';

const SEARCH_ENDPOINT = '/search/album?q={QUERY}';
const ALBUM_ENDPOINT = '/album/{ID}';

async function searchAlbums(query: string): Promise<Album[]> {
  try {
    const { data } = await axios.get<SearchResponse>(
      PROXY_URL + API_URL + SEARCH_ENDPOINT.replace('{QUERY}', query),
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

async function findAlbum(id: string): Promise<AlbumDetails | null> {
  try {
    const { data } = await axios.get<AlbumResponse>(
      PROXY_URL + API_URL + ALBUM_ENDPOINT.replace('{ID}', id),
    );

    if ('error' in data) throw new Error();

    return {
      id: data.id,
      title: data.title,
      artist: data.artist.name,
      cover: data.cover_big,
      releaseYear: new Date(data.release_date).getFullYear(),
      genre: data.genres.data[0].name,
      tracks: data.tracks.data.map((x) => ({
        id: x.id,
        title: x.title,
        artist: x.artist.name,
      })),
    };
  } catch (_) {
    return null;
  }
}

export { searchAlbums, findAlbum };
