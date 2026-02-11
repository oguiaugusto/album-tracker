import axios from 'axios';
import type { AlbumPublic } from '../types/album';
import type { Library } from '../types/library';

const API_URL = import.meta.env.VITE_API_URL;

const UPSERT_ENDPOINT = '/library/upsert';

async function upsertLibrary(library: Library, album: AlbumPublic) {
  try {
    await axios.put(API_URL + UPSERT_ENDPOINT, { library, album });
  } catch (err) {
    console.error(err);
  }
}

export { upsertLibrary };
