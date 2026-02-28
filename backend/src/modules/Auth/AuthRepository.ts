import { PrismaClient } from '../../../generated/prisma/client';
import { TransactionClient } from '../../../generated/prisma/internal/prismaNamespace';
import { PasswordResetDTO, RefreshTokenDTO, UserDTO } from './types';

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

  public async updateUser(id: string, data: Partial<UserDTO>, trx?: TransactionClient) {
    const instance = trx ?? this.prisma;
    return instance.user.update({ where: { id }, data });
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

  public async createPasswordReset(data: PasswordResetDTO) {
    await this.prisma.$transaction([
      this.prisma.passwordReset.deleteMany({ where: { userId: data.userId } }),
      this.prisma.passwordReset.create({ data }),
    ]);
  }

  public async findPasswordReset(tokenHash: string) {
    return this.prisma.passwordReset.findUnique({ where: { tokenHash } });
  }

  public async deletePasswordReset(tokenHash: string, trx?: TransactionClient) {
    const instance = trx ?? this.prisma;
    return instance.passwordReset.deleteMany({ where: { tokenHash } });
  }
}

export default AuthRepository;
