import 'dotenv/config';
import { StatusCodes } from 'http-status-codes';
import path from 'path';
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
import LyricsController from '../modules/Lyrics/LyricsController';

type Dependencies = {
  authMiddleware: AuthMiddleware;
  auth: AuthController;
  user: UserController,
  album: AlbumController;
  library: LibraryController;
  lyrics: LyricsController;
  scheduler: Scheduler;
};

class App {
  private clientPath = path.join(process.cwd(), 'backend', 'client');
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

    if (process.env.NODE_ENV === 'production') {
      console.log('Serving static frontend...');
      this.app.use(express.static(this.clientPath));

      const defaultDirectives = { ...helmet.contentSecurityPolicy.getDefaultDirectives() };
      delete defaultDirectives['img-src'];
      delete defaultDirectives['style-src'];
      delete defaultDirectives['font-src'];

      this.app.use(
        helmet({
          contentSecurityPolicy: {
            directives: {
              ...defaultDirectives,
              imgSrc: ["'self'", 'data:', 'https://cdn-images.dzcdn.net'],
              styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
              fontSrc: ["'self'", 'https://fonts.gstatic.com'],
            },
          },
        }),
      );
    } else {
      this.app.use(cors({ origin: process.env.ORIGIN, credentials: true }));
    }

    this.app.use(cookieParser());
    this.app.use(express.json({ limit: '6mb' }));
  }

  private routes() {
    this.app.get('/api', (_, res) => {
      res.status(StatusCodes.OK).json({ message: 'Online!' });
    });

    this.app.set('trust proxy', 1);
    this.app.use(
      '/api/auth',
      rateLimit({
        windowMs: 15 * 60 * 1000,
        max: 20,
      }),
      this.deps.auth.router(),
    );

    this.app.use(
      '/api/user',
      this.deps.authMiddleware.handle,
      this.deps.user.router(),
    );

    this.app.use(
      '/api/album',
      this.deps.authMiddleware.handle,
      this.deps.album.router(),
    );

    this.app.use(
      '/api/library',
      this.deps.authMiddleware.handle,
      this.deps.library.router(),
    );

    this.app.use(
      '/api/lyrics',
      this.deps.authMiddleware.handle,
      this.deps.lyrics.router(),
    );

    if (process.env.NODE_ENV === 'production') {
      this.app.get(/^\/(?!api).*/, (_, res) => {
        res.sendFile(path.join(this.clientPath, 'index.html'));
      });
    }
  }

  public start(PORT: string | number) {
    const envVars = ['NODE_ENV', 'DATABASE_URL', 'ORIGIN', 'JWT_SECRET', 'RESEND_API_KEY', 'GENIUS_ACCESS_TOKEN'];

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
