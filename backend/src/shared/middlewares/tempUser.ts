import { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../../../generated/prisma/client';
import RequestError from '../RequestError';

const { DATABASE_URL } = process.env;

const adapter = new PrismaPg({ connectionString: DATABASE_URL });
const prisma = new PrismaClient({ adapter });

class TempUserMiddleware {
  public static async handle(req: Request, _res: Response, next: NextFunction) {
    const user = await prisma.user.findFirst();

    if (!user) {
      throw new RequestError(
        StatusCodes.NOT_FOUND,
        'User not found',
      );
    }

    (req as any).user = user;
    next();
  };
}

export default TempUserMiddleware;
