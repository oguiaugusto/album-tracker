import { PrismaClient } from '../../../generated/prisma/client';
import { TransactionClient } from '../../../generated/prisma/internal/prismaNamespace';
import { LibraryDTO } from './types';

class LibraryRepository {
  constructor(private prisma: PrismaClient) {
    this.prisma = prisma;
  }

  public async upsert(data: LibraryDTO, trx?: TransactionClient) {
    const instance = trx ?? this.prisma;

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

  public async remove(userId: string, albumId: number) {
    return this.prisma.library.deleteMany({
      where: { userId, albumId },
    });
  }
}

export default LibraryRepository;
