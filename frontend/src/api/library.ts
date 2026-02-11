import axios from 'axios';
import type { AlbumPublic } from '../types/album';
import type { Library } from '../types/library';
import { toast } from 'react-toastify';

type Params = {
  q: string;
  sortBy: string;
  order: string;
};

const API_URL = import.meta.env.VITE_API_URL;

const UPSERT_ENDPOINT = '/library/upsert';
const REMOVE_ENDPOINT = '/library/';
const LIST_ENDPOINT = '/library/';

async function upsertLibrary(library: Library, album: AlbumPublic) {
  try {
    await axios.put(API_URL + UPSERT_ENDPOINT, { library, album });
  } catch (err: any) {
    let message = 'Error on saving album';
    if ('message' in err) message += `: ${err.message}`;
    toast.error(message);
  }
}

async function removeLibrary(albumId: number) {
  try {
    await axios.delete(API_URL + REMOVE_ENDPOINT + albumId);
  } catch (err: any) {
    let message = 'Error on removing album';
    if ('message' in err) message += `: ${err.message}`;
    toast.error(message);
  }
}

async function listLibrary(params: Params) {
  try {
    const { data } = await axios.get<AlbumPublic[]>(API_URL + LIST_ENDPOINT, {
      params,
    });
    return data;
  } catch (err: any) {
    let message = 'Error on loading library';
    if ('message' in err) message += `: ${err.message}`;
    toast.error(message);

    return [];
  }
}

export { upsertLibrary, removeLibrary, listLibrary };
