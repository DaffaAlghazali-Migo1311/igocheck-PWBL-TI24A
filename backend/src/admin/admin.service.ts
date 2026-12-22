import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomBytes, scryptSync } from 'node:crypto';
import { PRISMA_DB, type PrismaDb } from '../prisma/prisma.module.js';

type AdminRecord = {
  id: number;
  email: string;
  password: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
};

type SafeAdmin = Omit<AdminRecord, 'password'>;

function hashPassword(plain: string): string {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(plain, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function toSafeAdmin(admin: AdminRecord): SafeAdmin {
  const { password: _password, ...safeAdmin } = admin;
  return safeAdmin;
}

function isUniqueConflict(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const err = error as { code?: string; cause?: { code?: string } };
  const code = err.code ?? err.cause?.code;
  return code === 'P2002' || code === '23505';
}

@Injectable()
export class AdminService {
  constructor(@Inject(PRISMA_DB) private readonly database: PrismaDb) {}

  async findAll(): Promise<SafeAdmin[]> {
    const admins = (await this.database.orm.public.Admin.all()) as AdminRecord[];
    return admins.map(toSafeAdmin);
  }

  async findOne(id: number): Promise<SafeAdmin> {
    const admin = (await this.database.orm.public.Admin.where({ id }).first()) as
      | AdminRecord
      | null;

    if (!admin) {
      throw new NotFoundException(`Admin dengan id ${id} tidak ditemukan.`);
    }

    return toSafeAdmin(admin);
  }

  async create(input: {
    email: string;
    password: string;
    name: string;
  }): Promise<SafeAdmin> {
    const normalizedEmail = input.email.trim().toLowerCase();
    const existing = (await this.database.orm.public.Admin.where({
      email: normalizedEmail,
    }).first()) as AdminRecord | null;

    if (existing) {
      throw new ConflictException(`Email ${normalizedEmail} sudah terdaftar.`);
    }

    try {
      const created = (await this.database.orm.public.Admin.create({
        email: normalizedEmail,
        password: hashPassword(input.password),
        name: input.name.trim(),
      })) as AdminRecord;

      return toSafeAdmin(created);
    } catch (error) {
      if (isUniqueConflict(error)) {
        throw new ConflictException(`Email ${normalizedEmail} sudah terdaftar.`);
      }
      throw error;
    }
  }

  async update(
    id: number,
    input: { email?: string; password?: string; name?: string },
  ): Promise<SafeAdmin> {
    const existing = (await this.database.orm.public.Admin.where({ id }).first()) as
      | AdminRecord
      | null;

    if (!existing) {
      throw new NotFoundException(`Admin dengan id ${id} tidak ditemukan.`);
    }

    const nextEmail = input.email?.trim().toLowerCase();
    if (nextEmail && nextEmail !== existing.email.toLowerCase()) {
      const duplicate = (await this.database.orm.public.Admin.where({
        email: nextEmail,
      }).first()) as AdminRecord | null;

      if (duplicate) {
        throw new ConflictException(`Email ${nextEmail} sudah digunakan.`);
      }
    }

    const patchData: Partial<Pick<AdminRecord, 'email' | 'password' | 'name'>> =
      {};
    if (nextEmail !== undefined) patchData.email = nextEmail;
    if (input.password !== undefined) {
      patchData.password = hashPassword(input.password);
    }
    if (input.name !== undefined) patchData.name = input.name.trim();

    try {
      await this.database.orm.public.Admin.where({ id }).update(patchData);
    } catch (error) {
      if (isUniqueConflict(error)) {
        throw new ConflictException(
          `Email ${nextEmail ?? input.email} sudah digunakan.`,
        );
      }
      throw error;
    }

    const updated = (await this.database.orm.public.Admin.where({ id }).first()) as
      | AdminRecord
      | null;

    if (!updated) {
      throw new NotFoundException(`Admin dengan id ${id} tidak ditemukan.`);
    }

    return toSafeAdmin(updated);
  }

  async remove(id: number) {
    const existing = (await this.database.orm.public.Admin.where({ id }).first()) as
      | AdminRecord
      | null;

    if (!existing) {
      throw new NotFoundException(`Admin dengan id ${id} tidak ditemukan.`);
    }

    await this.database.orm.public.Admin.where({ id }).delete();
    return { deleted: true, admin: toSafeAdmin(existing) };
  }
}