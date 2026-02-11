import z from 'zod';
import rescue from 'express-rescue';
import { Request, Response, Router } from 'express';
import { StatusCodes } from 'http-status-codes';
import { PrismaClient } from '../../../generated/prisma/client';
import LibraryRepository from './LibraryRepository';
import AlbumRepository from '../Album/AlbumRepository';

class LibraryController {
  constructor(
    private prisma: PrismaClient,
    private repo: LibraryRepository,
    private albumRepo: AlbumRepository,
  ) {
    this.prisma = prisma;
    this.repo = repo;
    this.albumRepo = albumRepo;
  }

  public router() {
    const router = Router();

    router.put('/upsert', rescue(this.upsert));
    router.delete('/:albumId', rescue(this.remove));

    return router;
  }

  private get schema() {
    return {
      upsert: z.object({
        library: z.object({
          albumRating: z.number().min(0).max(10).optional(),
          albumReview: z.string().max(1000).optional(),
          trackRatings: z.record(z.string(), z.number().min(0).max(10)).optional(),
        }).optional(),
        album: z.object({
          id: z.number(),
          title: z.string(),
          artist: z.string(),
          contributors: z.array(z.string()).default([]),
          cover: z.string(),
          genre: z.string().optional(),
          releaseYear: z.number(),
          originalYear: z.number().optional(),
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
      userId: (req as any).user.id,
    };

    await this.prisma.$transaction(async (trx) => {
      await this.albumRepo.upsert(x.album, trx);
      await this.repo.upsert(library, trx);
    });

    res.status(StatusCodes.OK).send();
  };

  private remove = async (req: Request, res: Response) => {
    const userId = (req as any).user.id;
    const albumId = z.coerce.number().int().positive().parse(req.params.albumId);

    if (!userId || Number.isNaN(albumId)) {
      res.status(StatusCodes.NO_CONTENT).send();
      return;
    }

    await this.repo.remove(userId, albumId);
    
    res.status(StatusCodes.NO_CONTENT).send();
  };
}

export default LibraryController;
