import axios from 'axios';
import type { AlbumPublic } from '../types/album';
import type { Library } from '../types/library';
import { handleToastError } from '../utils/handleToastError';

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
    handleToastError(err, 'Error on saving album');
  }
}

async function removeLibrary(albumId: number) {
  try {
    await axios.delete(API_URL + REMOVE_ENDPOINT + albumId);
  } catch (err: any) {
    handleToastError(err, 'Error on removing album');
  }
}

async function listLibrary(params: Params) {
  try {
    const { data } = await axios.get<AlbumPublic[]>(API_URL + LIST_ENDPOINT, {
      params,
    });
    return data;
  } catch (err: any) {
    handleToastError(err, 'Error on loading library');
    return [];
  }
}

export { upsertLibrary, removeLibrary, listLibrary };
