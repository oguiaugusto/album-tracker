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

const { DATABASE_URL, PORT = 3001 } = process.env;
 
function main() {
  const adapter = new PrismaPg({ connectionString: DATABASE_URL });
  const prisma = new PrismaClient({ adapter });

  const authMiddleware = new AuthMiddleware();

  const authRepo = new AuthRepository(prisma);
  const albumRepo = new AlbumRepository(prisma);
  const libraryRepo = new LibraryRepository(prisma);

  const auth = new AuthController(authRepo, authMiddleware);
  const album = new AlbumController(albumRepo);
  const library = new LibraryController(prisma, libraryRepo, albumRepo);

  const app = new App({ authMiddleware, auth, album, library });
  app.start(PORT);
}

main();
