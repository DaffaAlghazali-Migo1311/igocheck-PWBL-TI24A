import {
  Body,
  ConflictException,
  Controller,
  HttpCode,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { guardDb } from '../common/db-error.js';
import { db } from '../prisma/db.js';
import { LoginDto, RegisterDto } from './auth.dto.js';
import { createToken } from './token.js';

const TAKEN = 'Email sudah terdaftar';

function hash(password: string): string {
  const salt = randomBytes(16).toString('hex');
  return `${salt}:${scryptSync(password, salt, 64).toString('hex')}`;
}

function matches(password: string, stored: string): boolean {
  const [salt, key] = stored.split(':');
  if (!salt || !key) return false;
  const a = Buffer.from(key, 'hex');
  const b = scryptSync(password, salt, 64);
  return a.length === b.length && timingSafeEqual(a, b);
}

function session(
  row: { id: number; name: string; email: string },
  role: 'admin' | 'user',
) {
  return {
    token: createToken({ sub: row.id, role, name: row.name }),
    user: { name: row.name, email: row.email, role },
  };
}

@Controller('auth')
export class AuthController {
  // Pendaftaran selalu membuat akun pengguna biasa, bukan admin
  @Post('register')
  async register(@Body() dto: RegisterDto) {
    const email = dto.email.trim().toLowerCase();
    if (await db.orm.public.Admin.where({ email }).first()) {
      throw new ConflictException(TAKEN);
    }
    const row = await guardDb(
      db.orm.public.User.create({
        email,
        name: dto.name.trim(),
        password: hash(dto.password),
      }),
      TAKEN,
    );
    return session(row, 'user');
  }

  @Post('login')
  @HttpCode(200)
  async login(@Body() dto: LoginDto) {
    const email = dto.email.trim().toLowerCase();
    const admin = await db.orm.public.Admin.where({ email }).first();
    if (admin && matches(dto.password, admin.password)) {
      return session(admin, 'admin');
    }
    const user = await db.orm.public.User.where({ email }).first();
    if (user && matches(dto.password, user.password)) {
      return session(user, 'user');
    }
    throw new UnauthorizedException('Email atau password salah');
  }
}
