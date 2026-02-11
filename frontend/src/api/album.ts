import axios from 'axios';
import type { AlbumPublic, AlbumSearch } from '../types/album';
import { handleToastError } from '../utils/handleToastError';

const API_URL = import.meta.env.VITE_API_URL;

const SEARCH_ENDPOINT = '/album/search';
const DETAILS_ENDPOINT = '/album/';

async function searchAlbums(q: string) {
  try {
    console.log(API_URL + SEARCH_ENDPOINT);
    const { data } = await axios.get<AlbumSearch[]>(API_URL + SEARCH_ENDPOINT, {
      params: { q },
    });

    console.log(data);

    return data;
  } catch (err: any) {
    handleToastError(err, 'Error on searching albums');
    return [];
  }
}

async function findAlbum(id: string) {
  try {
    const { data } = await axios.get<AlbumPublic>(
      API_URL + DETAILS_ENDPOINT + id,
    );

    return data;
  } catch (err: any) {
    handleToastError(err, 'Error on loading album');
    return null;
  }
}

export { searchAlbums, findAlbum };
