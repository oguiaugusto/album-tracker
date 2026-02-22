import { api } from '.';
import type { AlbumPublic, AlbumSearch } from '../types/album';
import { handleToastError } from '../utils/handleToastError';

const SEARCH_ENDPOINT = '/album/search';
const DETAILS_ENDPOINT = '/album/';

async function searchAlbums(q: string) {
  try {
    const { data } = await api.get<AlbumSearch[]>(SEARCH_ENDPOINT, {
      params: { q },
    });

    return data;
  } catch (err: any) {
    handleToastError(err, 'Error on searching albums');
    return [];
  }
}

async function findAlbum(id: string) {
  try {
    const { data } = await api.get<AlbumPublic>(DETAILS_ENDPOINT + id);

    return data;
  } catch (err: any) {
    handleToastError(err, 'Error on loading album');
    return null;
  }
}

export { searchAlbums, findAlbum };
