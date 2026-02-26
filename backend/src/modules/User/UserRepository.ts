import { PrismaClient } from '../../../generated/prisma/client';

class UserRepository {
  constructor(private prisma: PrismaClient) {}

  public findUser(id: string) {
    return this.prisma.user.findUnique({ where: { id } });
  }
}

export default UserRepository;
