import { PrismaClient } from '../../../generated/prisma/client';
import { RefreshTokenDTO, UserDTO } from './types';

class AuthRepository {
  constructor(private prisma: PrismaClient) {}

  public async createUser(data: UserDTO) {
    return this.prisma.user.create({ data });
  }

  public async createRefreshToken(data: RefreshTokenDTO) {
    return this.prisma.refreshToken.create({ data });
  }

  public async findUserByEmail(email: string) {
    return this.prisma.user.findUnique({ where: { email } });
  }
  
  public async findRefreshToken(tokenHash: string) {
    return this.prisma.refreshToken.findUnique({ where: { tokenHash } });
  }

  public async deleteRefreshToken(tokenHash: string) {
    return this.prisma.refreshToken.deleteMany({ where: { tokenHash } });
  }

  public async deleteAllTokens(userId: string) {
    return this.prisma.refreshToken.deleteMany({ where: { userId } });
  }
}

export default AuthRepository;
