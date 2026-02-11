export * from '../../../shared/types/album';
import type { AlbumPublic } from '../../../shared/types/album';

export type LibraryAlbum = Omit<AlbumPublic, 'tracks' | 'library'> & AlbumPublic['library'];
