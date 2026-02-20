import { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import Token from '../../modules/Auth/helpers/Token';
import RequestError from '../RequestError';

class AuthMiddleware {
  public async handle(req: Request, _res: Response, next: NextFunction) {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith('Bearer ')) {
      throw new RequestError(StatusCodes.UNAUTHORIZED, 'Unauthorized');
    }

    const token = authHeader.split(' ')[1];
    const payload = await Token.verifyAccessToken(token);

    if (!payload || !payload.sub) {
      throw new RequestError(StatusCodes.UNAUTHORIZED, 'Unauthorized');
    }

    (req as any).userId = payload.sub;
    next();
  }
}

export default AuthMiddleware;
