import 'dotenv/config';
import { StatusCodes } from 'http-status-codes';
import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import ErrorMiddleware from '../shared/middlewares/error';
import AuthController from '../modules/Auth/AuthController';
import UserController from '../modules/User/UserController';
import AlbumController from '../modules/Album/AlbumController';
import LibraryController from '../modules/Library/LibraryController';
import AuthMiddleware from '../shared/middlewares/authMiddleware';
import Scheduler from '../shared/utils/Scheduler';

type Dependencies = {
  authMiddleware: AuthMiddleware;
  auth: AuthController;
  user: UserController,
  album: AlbumController;
  library: LibraryController;
  scheduler: Scheduler;
};

class App {
  private app = express();

  constructor(private deps: Dependencies) {
    this.config();
    this.routes();
    this.app.use(ErrorMiddleware.handle);
  }

  private config() {
    const accessControl: express.RequestHandler = (_req, res, next) => {
      res.header(
        'Access-Control-Allow-Methods',
        'GET,POST,DELETE,OPTIONS,PUT,PATCH',
      );
      res.header('Access-Control-Allow-Headers', '*');
      next();
    };

    this.app.use(accessControl);
    this.app.use(cors({ origin: process.env.ORIGIN, credentials: true }));

    this.app.use(helmet());

    this.app.use(cookieParser());
    this.app.use(express.json({ limit: '6mb' }));
  }

  private routes() {
    this.app.get('/', (_, res) => {
      res.status(StatusCodes.OK).json({ message: 'Online!' });
    });

    this.app.use(
      '/auth',
      rateLimit({
        windowMs: 15 * 60 * 1000,
        max: 20,
      }),
      this.deps.auth.router(),
    );

    this.app.use(
      '/user',
      this.deps.authMiddleware.handle,
      this.deps.user.router(),
    );

    this.app.use(
      '/album',
      this.deps.authMiddleware.handle,
      this.deps.album.router(),
    );

    this.app.use(
      '/library',
      this.deps.authMiddleware.handle,
      this.deps.library.router(),
    );
  }

  public start(PORT: string | number) {
    const envVars = ['NODE_ENV', 'DATABASE_URL', 'ORIGIN', 'JWT_SECRET'];

    const invalidEnvVars = envVars.some((str) => {
      const envVar = process.env[str];
      return !envVar || envVar.length === 0;
    });

    if (invalidEnvVars) {
      throw new Error('Environment variables not properly configured');
    }

    this.deps.scheduler.start();

    return this.app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  }
}

export default App;
