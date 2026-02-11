import { PrismaClient } from '../../../generated/prisma/client';
import { TransactionClient } from '../../../generated/prisma/internal/prismaNamespace';
import { AlbumDTO } from './types';

class AlbumRepository {
  constructor(private prisma: PrismaClient) {
    this.prisma = prisma;
  }

  public async upsert(data: AlbumDTO, trx?: TransactionClient) {
    const instance = trx ?? this.prisma;

    return instance.album.upsert({
      where: { id: data.id },
      create: data,
      update: {},
    });
  }

  public async findById(id: number, userId: string) {
    return this.prisma.album.findUnique({
      where: { id },
      include: { library: { where: { userId } } },
    });
  }
}

export default AlbumRepository;
