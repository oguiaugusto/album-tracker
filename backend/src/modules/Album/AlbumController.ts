import z from 'zod';
import axios from 'axios';
import rescue from 'express-rescue';
import { Request, Response, Router } from 'express';
import { StatusCodes } from 'http-status-codes';
import { PrismaClient } from '../../../generated/prisma/client';
import { AlbumSearch, DeezerAlbumResponse, DeezerSearchResponse } from './types';
import { findOriginalYear } from './api/musicbrainz';
import AlbumRepository from './AlbumRepository';
import RequestError from '../../shared/RequestError';

const API_URL = 'https://api.deezer.com';

const SEARCH_ENDPOINT = '/search/album';
const DETAILS_ENDPOINT = '/album/';

class AlbumController {
  constructor(
    private prisma: PrismaClient,
    private repo: AlbumRepository,
  ) {
    this.prisma = prisma;
    this.repo = repo;
  }

  public router() {
    const router = Router();

    router.get('/search', rescue(this.search));
    router.get('/:id', rescue(this.details));

    return router;
  }

  private search = async (req: Request, res: Response) => {
    const q = z.string().min(1).parse(req.query.q);

    const { data } = await axios.get<DeezerSearchResponse>(
      API_URL + SEARCH_ENDPOINT,
      { params: { q } },
    );

    const items: AlbumSearch[] = data.data.map((x) => ({
      id: x.id,
      title: x.title,
      artist: x.artist.name,
      cover: x.cover_big,
    }));

    res.status(StatusCodes.OK).json(items);
  };

  private details = async (req: Request, res: Response) => {
    const id = z.coerce.number().int().positive().parse(req.params.id);
    const userId = (req as any).user.id;

    const exAlbum = await this.repo.findById(id, userId);
    if (exAlbum) {
      const album = {
        ...exAlbum,
        library: exAlbum?.library?.[0],
      };
      res.status(StatusCodes.OK).json(album);
      return;
    }

    const { data } = await axios.get<DeezerAlbumResponse>(
      API_URL + DETAILS_ENDPOINT + id,
    );

    if ('error' in data) {
      throw new RequestError(
        StatusCodes.NOT_FOUND,
        'Album not found',
      );
    }

    const album = {
      id: data.id,
      title: data.title,
      artist: data.artist.name,
      contributors: data?.contributors?.map((x) => x.name),
      cover: data.cover_big,
      releaseYear: new Date(data.release_date).getFullYear(),
      originalYear: null as number | null,
      genre: data.genres.data[0]?.name ?? 'Unknown',
      tracks: data.tracks.data.map((x) => ({
        id: x.id,
        title: x.title,
        artist: x.artist.name,
      })),
    };

    try {
      const originalYear = await findOriginalYear(album.artist, album.title);
      album.originalYear = originalYear;
    } catch {
      album.originalYear = null;
    }

    res.status(StatusCodes.OK).json(album);
  };
}

export default AlbumController;
