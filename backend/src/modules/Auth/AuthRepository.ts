import { PrismaClient } from '../../../generated/prisma/client';
import { RefreshTokenDTO, UserDTO } from './types';

class AuthRepository {
  constructor(private prisma: PrismaClient) {
    this.prisma = prisma;
  }

  public async createUser(data: UserDTO) {
    return this.prisma.user.create({ data });
  }

  public async createRefreshToken(data: RefreshTokenDTO) {
    return this.prisma.refreshToken.create({ data });
  }

  public async findUserByEmail(email: string) {
    return this.prisma.user.findUnique({ where: { email } });
  }
}

export default AuthRepository;
