import 'dotenv/config';

import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../../generated/prisma/client';

import App from './app';
import AuthRepository from '../modules/Auth/AuthRepository';
import AuthController from '../modules/Auth/AuthController';
import LibraryRepository from '../modules/Library/LibraryRepository';
import LibraryController from '../modules/Library/LibraryController';
import AlbumRepository from '../modules/Album/AlbumRepository';
import AlbumController from '../modules/Album/AlbumController';
import AuthMiddleware from '../shared/middlewares/authMiddleware';
import UserRepository from '../modules/User/UserRepository';
import UserController from '../modules/User/UserController';
import Email from '../shared/email/Email';
import Scheduler from '../shared/utils/Scheduler';
import LyricsRepository from '../modules/Lyrics/LyricsRepository';
import LyricsController from '../modules/Lyrics/LyricsController';

const { DATABASE_URL, PORT = 3001 } = process.env;
 
function main() {
  const adapter = new PrismaPg({ connectionString: DATABASE_URL });
  const prisma = new PrismaClient({ adapter });

  const email = new Email();

  const authMiddleware = new AuthMiddleware();

  const authRepo = new AuthRepository(prisma);
  const userRepo = new UserRepository(prisma);
  const albumRepo = new AlbumRepository(prisma);
  const libraryRepo = new LibraryRepository(prisma);
  const lyricsRepo = new LyricsRepository(prisma);

  const auth = new AuthController(prisma, authRepo, authMiddleware, email);
  const user = new UserController(userRepo, libraryRepo);
  const album = new AlbumController(albumRepo);
  const library = new LibraryController(prisma, libraryRepo, albumRepo);
  const lyrics = new LyricsController(lyricsRepo);

  const scheduler = new Scheduler(prisma);

  const app = new App({ authMiddleware, auth, user, album, library, lyrics, scheduler });
  app.start(PORT);
}

main();
