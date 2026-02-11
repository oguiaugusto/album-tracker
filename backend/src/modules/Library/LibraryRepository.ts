import { PrismaClient } from '../../../generated/prisma/client';
import { TransactionClient } from '../../../generated/prisma/internal/prismaNamespace';
import { LibraryDTO } from './types';

class LibraryRepository {
  constructor(private client: PrismaClient) {
    this.client = client;
  }

  public async upsert(data: LibraryDTO, trx?: TransactionClient) {
    const instance = trx ?? this.client;

    return instance.library.upsert({
      where: { libraryId: { userId: data.userId, albumId: data.albumId } },
      create: data,
      update: {
        albumRating: data.albumRating,
        albumReview: data.albumReview,
        trackRatings: data.trackRatings,
      },
    });
  }
}

export default LibraryRepository;
