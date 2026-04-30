import { PrismaClient } from '../../../generated/prisma/client';
import { Lyrics } from './types';

class LyricsRepository {
  constructor(private prisma: PrismaClient) {}

  public async upsert(data: Lyrics) {
    return this.prisma.lyrics.upsert({
      where: { lyricsId: { albumId: data.albumId, trackId: data.trackId } },
      create: data,
      update: {},
    });
  }

  public async findById(albumId: number, trackId: number) {
    return this.prisma.lyrics.findUnique({
      where: { lyricsId: { albumId, trackId } },
    });
  }
}

export default LyricsRepository;
