import nodeCron from 'node-cron';
import { PrismaClient } from '../../../generated/prisma/client';
import { dayjsUtc } from './dayjsUtc';

class Scheduler {
  constructor(private prisma: PrismaClient) {}

  private async cleanUpRefreshTokens() {
    return this.prisma.refreshToken.deleteMany({
      where: {
        expiresAt: { lt: dayjsUtc.toDate() },
      },
    });
  }

  public start() {
    nodeCron.schedule('0 0 * * *', async () => {
      console.log('Running refresh token cleanup job...');

      try {
        const result = await this.cleanUpRefreshTokens();
        console.log(`Cleaned up ${result.count} expired refresh tokens.`);
      } catch (err) {
        console.error('Refresh token cleanup failed:', err);
      }
    });
  }
}

export default Scheduler;
