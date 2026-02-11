import 'dotenv/config';
import App from './app';
import LibraryController from '../modules/Library/LibraryController';
import LibraryRepository from '../modules/Library/LibraryRepository';
import AlbumRepository from '../modules/Album/AlbumRepository';

import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../../generated/prisma/client';

const { DATABASE_URL, PORT = 3001 } = process.env;
 
function main() {
  const adapter = new PrismaPg({ connectionString: DATABASE_URL });
  const prisma = new PrismaClient({ adapter });

  const libraryRepo = new LibraryRepository(prisma);
  const albumRepo = new AlbumRepository(prisma);

  const library = new LibraryController(prisma, libraryRepo, albumRepo);

  const app = new App({ library });
  app.start(PORT);
}

main();
