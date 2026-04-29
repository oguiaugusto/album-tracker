import { Prisma, PrismaClient } from '../../../generated/prisma/client';
import { TransactionClient } from '../../../generated/prisma/internal/prismaNamespace';
import { SORT_FIELDS } from './constants';
import { LibraryDTO } from './types';

type Params = {
  q: string;
  sortBy: typeof SORT_FIELDS[number];
  order: 'asc' | 'desc';
};

class LibraryRepository {
  constructor(private prisma: PrismaClient) {}

  public async upsert(data: LibraryDTO, trx?: TransactionClient) {
    const instance = trx ?? this.prisma;

    return instance.library.upsert({
      where: { libraryId: { userId: data.userId, albumId: data.albumId } },
      create: data,
      update: {
        albumRating: data.albumRating,
        albumIsFavorite: data.albumIsFavorite,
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

  public async findAllWithAlbums(userId: string, params: Params) {
    const searchFields = ['artist', 'title', 'genre'];

    let orderBy: Prisma.LibraryOrderByWithRelationInput[];

    const getMultiOrderBy = (currField: string) => {
      const arr: typeof orderBy = [];
      const order = params.order;

      if (currField !== 'artist') arr.push({ album: { artist: order } });
      if (currField !== 'title') arr.push({ album: { title: order } });
      if (currField !== 'originalYear') arr.push({ album: { originalYear: order } });
      if (currField !== 'releaseYear') arr.push({ album: { releaseYear: order } });
      if (currField !== 'updatedAt') arr.push({ updatedAt: order });

      return arr;
    };

    if (params.sortBy === 'albumRating') {
      orderBy = [
        { albumRating: params.order },
        { albumIsFavorite: params.order },
        ...getMultiOrderBy(params.sortBy),
      ];
    } else if (params.sortBy === 'originalYear') {
      orderBy = [
        { album: { originalYear: params.order } },
        ...getMultiOrderBy(params.sortBy),
      ];
    } else if (params.sortBy === 'updatedAt') {
      orderBy = [
        { updatedAt: params.order },
        ...getMultiOrderBy(params.sortBy),
      ];
    } else {
      orderBy = [
        { album: { [params.sortBy]: params.order } },
        ...getMultiOrderBy(params.sortBy),
      ];
    }

    const albumWhere: Prisma.LibraryWhereInput['album'] = {
      OR: searchFields.map((x) => ({
        [x]: {
          contains: params.q,
          mode: 'insensitive',
        },
      })),
    };

    return this.prisma.library.findMany({
      where: {
        userId,
        album: params.q.trim() ? albumWhere : undefined,
      },
      include: { album: true },
      orderBy,
    });
  }

  public async findAllByUserId(userId: string) {
    return this.prisma.library.findMany({
      where: { userId },
    });
  }
}

export default LibraryRepository;
