import { ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { PRISMA_DB, type PrismaDb } from '../prisma/prisma.module';

@Injectable()
export class AdminService {
  constructor(@Inject(PRISMA_DB) private readonly database: PrismaDb) {}

  async findAll() {
    const admins = await this.database.admin.findMany({
      orderBy: { id: 'asc' },
    });

    return admins.map(({ password: _password, ...safeAdmin }) => safeAdmin);
  }

  async findOne(id: number) {
    const admin = await this.database.admin.findUnique({
      where: { id },
    });

    if (!admin) {
      throw new NotFoundException(`Admin dengan id ${id} tidak ditemukan.`);
    }

    const { password: _password, ...safeAdmin } = admin;
    return safeAdmin;
  }

  async create(input: { email: string; password: string; name: string }) {
    const existing = await this.database.admin.findUnique({
      where: { email: input.email },
    });

    if (existing) {
      throw new ConflictException(`Email ${input.email} sudah terdaftar.`);
    }

    const created = await this.database.admin.create({
      data: {
        email: input.email,
        password: input.password,
        name: input.name,
      },
    });

    const { password: _password, ...safeAdmin } = created;
    return safeAdmin;
  }
}
