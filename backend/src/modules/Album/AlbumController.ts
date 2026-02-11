import z from 'zod';
import axios from 'axios';
import rescue from 'express-rescue';
import { Request, Response, Router } from 'express';
import { StatusCodes } from 'http-status-codes';
import { PrismaClient } from '../../../generated/prisma/client';
import { DeezerSearchResponse } from './types';
import AlbumRepository from './AlbumRepository';

const API_URL = 'https://api.deezer.com';

const SEARCH_ENDPOINT = '/search/album';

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

    return router;
  }

  private search = async (req: Request, res: Response) => {
    const q = z.string().min(1).parse(req.query.q);

    const { data } = await axios.get<DeezerSearchResponse>(
      API_URL + SEARCH_ENDPOINT,
      { params: { q } },
    );

    const items = data.data.map((x) => ({
      id: x.id,
      title: x.title,
      artist: x.artist.name,
      cover: x.cover_big,
    }));

    res.status(StatusCodes.OK).json({ data: items });
  };
}

export default AlbumController;
