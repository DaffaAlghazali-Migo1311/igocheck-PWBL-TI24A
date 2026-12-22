import { Injectable } from '@nestjs/common';
import { randomBytes, scrypt } from 'node:crypto';
import { promisify } from 'node:util';
import { found, guardDb } from '../common/db-error.js';
import { CreateAdminDto, UpdateAdminDto } from '../common/dto/igocheck.dto.js';
import { db } from '../prisma/db.js';

const scryptAsync = promisify(scrypt);
const DUPLICATE = 'Email sudah terdaftar';
const MISSING = 'Admin tidak ditemukan';

async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString('hex');
  const hash = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${salt}:${hash.toString('hex')}`;
}

function toSafe<T extends { password: string }>(row: T): Omit<T, 'password'> {
  const { password: _password, ...safe } = row;
  return safe;
}

@Injectable()
export class AdminService {
  async create(dto: CreateAdminDto) {
    const row = await guardDb(
      db.orm.public.Admin.create({
        email: dto.email.trim().toLowerCase(),
        name: dto.name.trim(),
        password: await hashPassword(dto.password),
      }),
      DUPLICATE,
    );
    return toSafe(row);
  }

  async findAll() {
    const rows = await db.orm.public.Admin.orderBy((a) => a.id.asc()).all();
    return rows.map((row) => toSafe(row));
  }

  async findOne(id: number) {
    const row = await db.orm.public.Admin.where({ id }).first();
    return toSafe(found(row, MISSING));
  }

  async update(id: number, dto: UpdateAdminDto) {
    const data = {
      ...(dto.email !== undefined && { email: dto.email.trim().toLowerCase() }),
      ...(dto.name !== undefined && { name: dto.name.trim() }),
      ...(dto.password !== undefined && {
        password: await hashPassword(dto.password),
      }),
    };
    if (Object.keys(data).length === 0) return this.findOne(id);
    const row = await guardDb(
      db.orm.public.Admin.where({ id }).updateFirst(data),
      DUPLICATE,
    );
    return toSafe(found(row, MISSING));
  }

  async remove(id: number): Promise<void> {
    found(await db.orm.public.Admin.where({ id }).deleteFirst(), MISSING);
  }
}
