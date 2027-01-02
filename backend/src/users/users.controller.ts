import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { randomBytes, scryptSync } from 'node:crypto';
import { found, guardDb } from '../common/db-error.js';
import { IdPipe } from '../common/id.pipe.js';
import { db } from '../prisma/db.js';
import { CreateAccountDto, UpdateAccountDto } from './users.dto.js';
import { UsersGuard, type AdminRequest } from './users.guard.js';

type Role = 'admin' | 'user';

const TAKEN = 'Email sudah terdaftar';
const MISSING = 'Pengguna tidak ditemukan';

function hash(password: string): string {
  const salt = randomBytes(16).toString('hex');
  return `${salt}:${scryptSync(password, salt, 64).toString('hex')}`;
}

// Password tidak pernah ikut dikirim
function safe(
  row: { id: number; name: string; email: string; createdAt: unknown },
  role: Role,
) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    createdAt: String(row.createdAt),
    role,
  };
}

function table(role: string) {
  if (role === 'admin') return db.orm.public.Admin;
  if (role === 'user') return db.orm.public.User;
  throw new BadRequestException('Peran harus admin atau user');
}

// Email harus unik di antara admin dan pengguna sekaligus
async function ensureFree(email: string, role?: Role, id?: number) {
  const admin = await db.orm.public.Admin.where({ email }).first();
  const user = await db.orm.public.User.where({ email }).first();
  if (
    (admin && !(role === 'admin' && admin.id === id)) ||
    (user && !(role === 'user' && user.id === id))
  ) {
    throw new ConflictException(TAKEN);
  }
}

@Controller('users')
@UseGuards(UsersGuard)
export class UsersController {
  @Get()
  async findAll() {
    const admins = await db.orm.public.Admin.orderBy((a) => a.id.asc()).all();
    const users = await db.orm.public.User.orderBy((u) => u.id.asc()).all();
    return [
      ...admins.map((row) => safe(row, 'admin')),
      ...users.map((row) => safe(row, 'user')),
    ];
  }

  @Post()
  async create(@Body() dto: CreateAccountDto) {
    const email = dto.email.trim().toLowerCase();
    await ensureFree(email);
    const row = await guardDb(
      table(dto.role).create({
        email,
        name: dto.name.trim(),
        password: hash(dto.password),
      }),
      TAKEN,
    );
    return safe(row, dto.role);
  }

  @Patch(':role/:id')
  async update(
    @Param('role') role: Role,
    @Param('id', IdPipe) id: number,
    @Body() dto: UpdateAccountDto,
  ) {
    const target = table(role);
    const email = dto.email?.trim().toLowerCase();
    if (email) await ensureFree(email, role, id);
    const data = {
      ...(email && { email }),
      ...(dto.name !== undefined && { name: dto.name.trim() }),
      ...(dto.password !== undefined && { password: hash(dto.password) }),
    };
    const row =
      Object.keys(data).length === 0
        ? await target.where({ id }).first()
        : await guardDb(target.where({ id }).updateFirst(data), TAKEN);
    return safe(found(row, MISSING), role);
  }

  @Delete(':role/:id')
  async remove(
    @Param('role') role: Role,
    @Param('id', IdPipe) id: number,
    @Req() req: AdminRequest,
  ) {
    const target = table(role);
    if (role === 'admin' && id === req.session.sub) {
      throw new BadRequestException('Tidak bisa menghapus akun sendiri');
    }
    found(await target.where({ id }).deleteFirst(), MISSING);
    return { deleted: true };
  }
}
