import axios from 'axios';
import type { AlbumPublic } from '../types/album';
import type { Library } from '../types/library';

type Params = {
  q: string;
  sortBy: string;
  order: string;
};

const API_URL = import.meta.env.VITE_API_URL;

const UPSERT_ENDPOINT = '/library/upsert';
const LIST_ENDPOINT = '/library/';

async function upsertLibrary(library: Library, album: AlbumPublic) {
  try {
    await axios.put(API_URL + UPSERT_ENDPOINT, { library, album });
  } catch (err) {
    console.error(err);
  }
}

async function listLibrary(params: Params) {
  try {
    const { data } = await axios.get<AlbumPublic[]>(API_URL + LIST_ENDPOINT, { params });
    return data;
  } catch (err) {
    console.error(err);
    return [];
  }
}

export { upsertLibrary, listLibrary };
