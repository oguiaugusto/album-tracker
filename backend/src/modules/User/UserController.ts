import { Request, Response, Router } from 'express';
import { StatusCodes } from 'http-status-codes';
import z from 'zod';
import rescue from 'express-rescue';
import UserRepository from './UserRepository';
import LibraryRepository from '../Library/LibraryRepository';
import RequestError from '../../shared/RequestError';
import { UserPublic } from './types';

class UserController {
  constructor(private repo: UserRepository, private libraryRepo: LibraryRepository) {}

  public router() {
    const router = Router();

    router.get('/me', rescue(this.findUserPublic));
    router.patch('/change-name', rescue(this.changeName));

    return router;
  }
  
  private get schema() {
    return {
      changeName: z.object({
        name: z.string().nonempty().max(50),
      }),
    };
  }

  private findUserPublic = async (req: Request, res: Response) => {
    const id = (req as any).userId;

    const user = await this.repo.findUser(id);

    if (!user) {
      throw new RequestError(
        StatusCodes.UNAUTHORIZED,
        'Unauthorized',
      );
    }

    const libraries = await this.libraryRepo.findAllByUserId(id);

    const albumAvg: [number, number] = [0, 0];
    const trackAvg: [number, number] = [0, 0];

    for (const lib of libraries) {
      if (lib.albumRating) {
        albumAvg[0] += lib.albumRating;
        albumAvg[1]++;
      }

      const tracks = (lib.trackRatings ?? {}) as Record<string, number>;
      for (const rating of Object.values(tracks)) {
        if (rating > 0) {
          trackAvg[0] += rating;
          trackAvg[1]++;
        }
      }
    }

    const getAverage = ([sum, count]: [number, number]) => (
      count > 0 ? sum / count : 0
    );

    const userPublic: UserPublic = {
      id: user.id,
      email: user.email,
      name: user.name,
      activity: {
        albumsSaved: libraries.length,
        ratings: {
          album: {
            average: getAverage(albumAvg),
            count: albumAvg[1],
          },
          tracks:
          {
            average: getAverage(trackAvg),
            count: trackAvg[1],
          },
        },
      },
    };

    res.status(StatusCodes.OK).json(userPublic);
  };

  private changeName = async (req: Request, res: Response) => {
    const id = (req as any).userId;

    const x = this.schema.changeName.parse(req.body);
    await this.repo.updateUser(id, { name: x.name });

    res.status(StatusCodes.OK).json({ name: x.name });
  };
}

export default UserController;
