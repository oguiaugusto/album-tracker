import { PrismaClient } from '../../../generated/prisma/client';
import { UserDTO } from '../Auth/types';

class UserRepository {
  constructor(private prisma: PrismaClient) {}

  public findUser(id: string) {
    return this.prisma.user.findUnique({ where: { id } });
  }

  public async updateUser(id: string, data: Partial<UserDTO>) {
    return this.prisma.user.update({ where: { id }, data });
  }

  public async deleteUser(id: string) {
    return this.prisma.user.delete({ where: { id } });
  }
}

export default UserRepository;
