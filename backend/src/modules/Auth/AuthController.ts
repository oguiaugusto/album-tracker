import z from 'zod';
import bcrypt from 'bcrypt';
import rescue from 'express-rescue';
import { Request, Response, Router } from 'express';
import { StatusCodes } from 'http-status-codes';
import { RefreshTokenDTO } from './types';
import { dayjsUtc } from '../../shared/utils/dayjsUtc';
import AuthRepository from './AuthRepository';
import RequestError from '../../shared/RequestError';
import Token from './helpers/Token';

class AuthController {
  constructor(
    private repo: AuthRepository,
  ) {
    this.repo = repo;
  }

  private authRefreshPath = '/auth/refresh';

  public router() {
    const router = Router();

    router.post('/register', rescue(this.register));
    router.post('/login', rescue(this.login));

    return router;
  }

  private get schema() {
    return {
      register: z.object({
        name: z.string().nonempty().max(50),
        email: z.email(),
        password: z.string().min(8).max(100),
      }),
      login: z.object({
        email: z.email(),
        password: z.string().nonempty().max(100),
      }),
    };
  }

  private throwUnauthorizedError(): never {
    throw new RequestError(
      StatusCodes.UNAUTHORIZED,
      'Email or password is incorrect',
    );
  }

  private register = async (req: Request, res: Response) => {
    const x = this.schema.register.parse(req.body);

    const exEmail = await this.repo.findUserByEmail(x.email);
    if (exEmail) {
      throw new RequestError(
        StatusCodes.CONFLICT,
        'Email is already registered',
      );
    }

    const salt = await bcrypt.genSalt(11);
    const password = await bcrypt.hash(x.password, salt);

    await this.repo.createUser({ ...x, password });
    res.status(StatusCodes.CREATED).send();
  };

  private login = async (req: Request, res: Response) => {
    const x = this.schema.login.parse(req.body);

    const user = await this.repo.findUserByEmail(x.email);
    if (!user) this.throwUnauthorizedError();

    const matchingPassword = await bcrypt.compare(x.password, user.password);
    if (!matchingPassword) this.throwUnauthorizedError();

    const accessToken = await Token.signAccessToken(user.id);

    const refreshToken = Token.generateToken();
    const tokenHash = Token.hashToken(refreshToken);

    const refreshTokenDTO: RefreshTokenDTO = {
      tokenHash,
      userId: user.id,
      expiresAt: dayjsUtc.add(7, 'days').toDate(),
    };

    await this.repo.createRefreshToken(refreshTokenDTO);

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: 'lax',
      path: this.authRefreshPath,
    });
    res.status(StatusCodes.OK).json({ accessToken });
  };
}

export default AuthController;
