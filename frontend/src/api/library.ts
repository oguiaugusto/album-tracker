import axios from 'axios';
import type { AlbumDetails, Library } from '../interfaces/album';

const API_URL = import.meta.env.VITE_API_URL;

const UPSERT_ENDPOINT = '/library/upsert';

async function upsertLibrary(library: Library, album: AlbumDetails) {
  try {
    await axios.put(API_URL + UPSERT_ENDPOINT, { library, album });
  } catch (err) {
    console.error(err);
  }
}

export { upsertLibrary };
