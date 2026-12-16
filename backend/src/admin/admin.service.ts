import { ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { PRISMA_DB, type PrismaDb } from '../prisma/prisma.module.js';

type AdminRecord = {
  id: number;
  email: string;
  password: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
};

@Injectable()
export class AdminService {
  constructor(@Inject(PRISMA_DB) private readonly database: PrismaDb) {}

  async findAll() {
    const admins = (await this.database.orm.public.Admin.all()) as AdminRecord[];
    return admins.map(({ password: _password, ...safeAdmin }) => safeAdmin);
  }

  async findOne(id: number) {
    const admin = (await this.database.orm.public.Admin.where({ id }).first()) as AdminRecord | null;

    if (!admin) {
      throw new NotFoundException(`Admin dengan id ${id} tidak ditemukan.`);
    }

    const { password: _password, ...safeAdmin } = admin;
    return safeAdmin;
  }

  async create(input: { email: string; password: string; name: string }) {
    const existing = (await this.database.orm.public.Admin.where({
      email: input.email,
    }).first()) as AdminRecord | null;

    if (existing) {
      throw new ConflictException(`Email ${input.email} sudah terdaftar.`);
    }

    const created = (await this.database.orm.public.Admin.create({
      email: input.email,
      password: input.password,
      name: input.name,
    })) as AdminRecord;

    const { password: _password, ...safeAdmin } = created;
    return safeAdmin;
  }

  async update(
    id: number,
    input: { email?: string; password?: string; name?: string },
  ) {
    const existing = (await this.database.orm.public.Admin.where({ id }).first()) as AdminRecord | null;

    if (!existing) {
      throw new NotFoundException(`Admin dengan id ${id} tidak ditemukan.`);
    }

    if (input.email && input.email !== existing.email) {
      const duplicate = (await this.database.orm.public.Admin.where({
        email: input.email,
      }).first()) as AdminRecord | null;

      if (duplicate) {
        throw new ConflictException(`Email ${input.email} sudah digunakan.`);
      }
    }

    const patchData: Partial<Pick<AdminRecord, 'email' | 'password' | 'name'>> = {};
    if (input.email !== undefined) patchData.email = input.email;
    if (input.password !== undefined) patchData.password = input.password;
    if (input.name !== undefined) patchData.name = input.name;

    const updated = (await this.database.orm.public.Admin.where({ id }).update(
      patchData,
    )) as AdminRecord;

    const { password: _password, ...safeAdmin } = updated;
    return safeAdmin;
  }

  async remove(id: number) {
    const existing = (await this.database.orm.public.Admin.where({ id }).first()) as AdminRecord | null;

    if (!existing) {
      throw new NotFoundException(`Admin dengan id ${id} tidak ditemukan.`);
    }

    await this.database.orm.public.Admin.where({ id }).delete();
    const { password: _password, ...safeAdmin } = existing;
    return { deleted: true, admin: safeAdmin };
  }
}
