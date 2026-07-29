import z from 'zod';
import bcrypt from 'bcrypt';
import rescue from 'express-rescue';
import { CookieOptions, Request, Response, Router } from 'express';
import { StatusCodes } from 'http-status-codes';
import { PrismaClient } from '../../../generated/prisma/client';
import { PasswordResetDTO, RefreshTokenDTO } from './types';
import { dayjsUtc } from '../../shared/utils/dayjsUtc';
import AuthRepository from './AuthRepository';
import RequestError from '../../shared/RequestError';
import Token from './helpers/Token';
import AuthMiddleware from '../../shared/middlewares/authMiddleware';
import Email from '../../shared/email/Email';

const WRONG_CREDENTIALS = 'Email or password is incorrect';

class AuthController {
  constructor(
    private prisma: PrismaClient,
    private repo: AuthRepository,
    private authMiddleware: AuthMiddleware,
    private email: Email,
  ) {}

  private refreshTokenCookie: CookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };

  public router() {
    const router = Router();

    router.post('/register', rescue(this.register));
    router.post('/login', rescue(this.login));
    router.post('/refresh', rescue(this.refresh));

    router.post('/logout', rescue(this.logout));
    router.post('/logout-all', this.authMiddleware.handle, rescue(this.logoutAll));

    router.post('/forgot-password', rescue(this.forgotPassword));
    router.patch('/reset-password', rescue(this.resetPassword));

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
      forgotPassword: z.object({
        email: z.email(),
      }),
      resetPassword: z.object({
        token: z.string(),
        password: z.string().min(8).max(100),
      }),
    };
  }

  private throwUnauthorizedError(message = 'Unauthorized'): never {
    throw new RequestError(StatusCodes.UNAUTHORIZED, message);
  }

  private async setupTokens(res: Response, userId: string) {
    const accessToken = await Token.signAccessToken(userId);

    const refreshToken = Token.generateToken();
    const tokenHash = Token.hashToken(refreshToken);

    const refreshTokenDTO: RefreshTokenDTO = {
      tokenHash,
      userId: userId,
      expiresAt: dayjsUtc.add(7, 'days').toDate(),
    };

    await this.repo.createRefreshToken(refreshTokenDTO);

    res.cookie('refreshToken', refreshToken, this.refreshTokenCookie);

    return { accessToken };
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

    res.clearCookie('refreshToken', this.refreshTokenCookie);
    res.status(StatusCodes.CREATED).send();
  };

  private login = async (req: Request, res: Response) => {
    const x = this.schema.login.parse(req.body);

    const user = await this.repo.findUserByEmail(x.email);
    if (!user) this.throwUnauthorizedError(WRONG_CREDENTIALS);

    const matchingPassword = await bcrypt.compare(x.password, user.password);
    if (!matchingPassword) this.throwUnauthorizedError(WRONG_CREDENTIALS);

    const { accessToken } = await this.setupTokens(res, user.id);
    res.status(StatusCodes.OK).json({ accessToken });
  };

  private refresh = async (req: Request, res: Response) => {
    const oldToken: string = req.cookies?.refreshToken;
    if (!oldToken) this.throwUnauthorizedError();

    const oldTokenHash = Token.hashToken(oldToken);
    const stored = await this.repo.findRefreshToken(oldTokenHash);

    if (!stored) this.throwUnauthorizedError();
    if (dayjsUtc.isAfter(stored.expiresAt)) {
      await this.repo.deleteRefreshToken(oldTokenHash);
      this.throwUnauthorizedError();
    }

    await this.repo.deleteRefreshToken(oldTokenHash);
    const { accessToken } = await this.setupTokens(res, stored.userId);

    res.status(StatusCodes.OK).json({ accessToken });
  };

  private logout = async (req: Request, res: Response) => {
    const refreshToken: string = req.cookies?.refreshToken;

    if (refreshToken) {
      const tokenHash = Token.hashToken(refreshToken);
      await this.repo.deleteRefreshToken(tokenHash);
    }

    res.clearCookie('refreshToken', this.refreshTokenCookie);

    res.status(StatusCodes.OK).send();
  };

  private logoutAll = async (req: Request, res: Response) => {
    await this.repo.deleteAllTokens((req as any).userId);

    res.clearCookie('refreshToken', this.refreshTokenCookie);

    res.status(StatusCodes.OK).send();
  };

  private forgotPassword = async (req: Request, res: Response) => {
    const x = this.schema.forgotPassword.parse(req.body);

    const user = await this.repo.findUserByEmail(x.email);

    if (user) {
      const token = Token.generateToken();
      const data: PasswordResetDTO = {
        userId: user.id,
        tokenHash: Token.hashToken(token),
        expiresAt: dayjsUtc.add(30, 'minutes').toDate(),
      };

      const link = `${process.env.ORIGIN}/reset-password/${token}`;

      await this.repo.createPasswordReset(data);
      await this.email.sendPasswordResetEmail(x.email, link);
    }

    res.status(StatusCodes.OK).json({ sent: true });
  };

  private resetPassword = async (req: Request, res: Response) => {
    const x = this.schema.resetPassword.parse(req.body);

    const tokenHash = Token.hashToken(x.token);
    const passwordReset = await this.repo.findPasswordReset(tokenHash);

    if (!passwordReset) {
      throw new RequestError(
        StatusCodes.BAD_REQUEST,
        'The password reset link is invalid. Please request a new one',
      );
    }

    if (dayjsUtc.isAfter(passwordReset.expiresAt)) {
      throw new RequestError(
        StatusCodes.BAD_REQUEST,
        'The password reset link has expired. Please request a new one',
      );
    }

    const salt = await bcrypt.genSalt(11);
    const password = await bcrypt.hash(x.password, salt);

    await this.prisma.$transaction(async (trx) => {
      await this.repo.updateUser(passwordReset.userId, { password }, trx);
      await this.repo.deletePasswordReset(tokenHash, trx);
    });
    

    res.status(StatusCodes.OK).json({ success: true });
  };
}

export default AuthController;
