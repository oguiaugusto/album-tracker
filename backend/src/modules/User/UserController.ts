import { Request, Response, Router } from 'express';
import { StatusCodes } from 'http-status-codes';
import z from 'zod';
import bcrypt from 'bcrypt';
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
    router.patch('/change-password', rescue(this.changePassword));
    router.delete('/delete-account', rescue(this.deleteAccount));

    return router;
  }
  
  private get schema() {
    return {
      changeName: z.object({
        name: z.string().nonempty().max(50),
      }),
      changePassword: z.object({
        oldPassword: z.string().nonempty().max(50),
        newPassword: z.string().nonempty().max(100),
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

      const tracks = (lib.trackRatings ?? {}) as Record<string, { rating: number; isFavorite: boolean }>;
      for (const { rating } of Object.values(tracks)) {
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
          tracks: {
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

  private changePassword = async (req: Request, res: Response) => {
    const id = (req as any).userId;

    const x = this.schema.changePassword.parse(req.body);
    const user = await this.repo.findUser(id);

    const matchingPassword = await bcrypt.compare(x.oldPassword, user?.password || '');
    if (!matchingPassword) {
      throw new RequestError(
        StatusCodes.BAD_REQUEST,
        'Current Password is incorrect',
      );
    }

    const salt = await bcrypt.genSalt(11);
    const password = await bcrypt.hash(x.newPassword, salt);

    await this.repo.updateUser(id, { password });
    res.status(StatusCodes.OK).json({ success: true });
  };

  private deleteAccount = async (req: Request, res: Response) => {
    const id = (req as any).userId;

    await this.repo.deleteUser(id);

    res.status(StatusCodes.OK).json({ success: true });
  };
}

export default UserController;
