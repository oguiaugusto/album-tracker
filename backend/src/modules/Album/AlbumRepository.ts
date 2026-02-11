import { PrismaClient } from '../../../generated/prisma/client';
import { TransactionClient } from '../../../generated/prisma/internal/prismaNamespace';
import { AlbumDTO } from './types';

class AlbumRepository {
  constructor(private client: PrismaClient) {
    this.client = client;
  }

  public async upsert(data: AlbumDTO, trx?: TransactionClient) {
    const instance = trx ?? this.client;

    return instance.album.upsert({
      where: { id: data.id },
      create: data,
      update: {},
    });
  }
}

export default AlbumRepository;
