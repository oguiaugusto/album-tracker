import z from 'zod';
import rescue from 'express-rescue';
import { Request, Response, Router } from 'express';
import { StatusCodes } from 'http-status-codes';
import { PrismaClient } from '../../../generated/prisma/client';
import LibraryRepository from './LibraryRepository';
import AlbumRepository from '../Album/AlbumRepository';
import { SORT_FIELDS } from './constants';

class LibraryController {
  constructor(
    private prisma: PrismaClient,
    private repo: LibraryRepository,
    private albumRepo: AlbumRepository,
  ) {}

  public router() {
    const router = Router();

    router.put('/upsert', rescue(this.upsert));
    router.delete('/:albumId', rescue(this.remove));
    router.get('/', rescue(this.list));

    return router;
  }

  private get schema() {
    return {
      upsert: z.object({
        library: z.object({
          albumRating: z.number().min(0).max(10).optional(),
          albumIsFavorite: z.boolean(),
          albumReview: z.string().max(1000).optional(),
          trackRatings: z.record(
            z.string(),
            z.object({ rating: z.number().min(0).max(10), isFavorite: z.boolean() }),
          ).optional(),
        }).optional(),
        album: z.object({
          id: z.number(),
          title: z.string(),
          artist: z.string(),
          contributors: z.array(z.string()).default([]),
          cover: z.string(),
          genre: z.string(),
          releaseYear: z.number(),
          originalYear: z.number().optional().nullable(),
          tracks: z.array(
            z.object({
              id: z.number(),
              title: z.string(),
              artist: z.string(),
            }),
          ).default([]),
        }),
      }),
    };
  }

  private upsert = async (req: Request, res: Response) => {
    const x = this.schema.upsert.parse(req.body);
    const library = {
      ...(x.library ?? {}),
      albumId: x.album.id,
      userId: (req as any).userId,
    };

    await this.prisma.$transaction(async (trx) => {
      await this.albumRepo.upsert(x.album, trx);
      await this.repo.upsert(library, trx);
    });

    res.status(StatusCodes.OK).send();
  };

  private remove = async (req: Request, res: Response) => {
    const userId = (req as any).userId;
    const albumId = z.coerce.number().int().positive().parse(req.params.albumId);

    if (!userId || Number.isNaN(albumId)) {
      res.status(StatusCodes.NO_CONTENT).send();
      return;
    }

    await this.repo.remove(userId, albumId);
    
    res.status(StatusCodes.NO_CONTENT).send();
  };

  private list = async (req: Request, res: Response) => {
    const userId = (req as any).userId;

    const q = String(req.query.q || '');
    const sortByParam = String(req.query.sortBy || '');
    const orderParam = String(req.query.order || '').toLowerCase();

    let sortBy: typeof SORT_FIELDS[number];
    const order: 'asc' | 'desc' = orderParam === 'desc' ? 'desc' : 'asc';

    if (!SORT_FIELDS.includes(sortByParam as any)) {
      sortBy = SORT_FIELDS[0];
    } else {
      sortBy = sortByParam as typeof sortBy;
    }

    const allLibrariesWithAlbums = await this.repo.findAllWithAlbums(userId, { q, sortBy, order });
    const albums = allLibrariesWithAlbums.map((x) => {
      const { album, ...library } = x;
      return { ...album, library };
    });

    res.status(StatusCodes.OK).json(albums);
  };
}

export default LibraryController;
