import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { readToken, type Session } from '../auth/token.js';
import { db } from '../prisma/db.js';

export type AdminRequest = {
  headers: { authorization?: string };
  session: Session;
};

// Data akun bersifat pribadi: selalu wajib admin, apa pun isi AUTH_REQUIRED
@Injectable()
export class UsersGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<AdminRequest>();
    const session = readToken(req.headers.authorization);
    if (!session) throw new UnauthorizedException('Silakan login dulu');
    if (
      session.role !== 'admin' ||
      !(await db.orm.public.Admin.where({ id: session.sub }).first())
    ) {
      throw new ForbiddenException('Khusus admin');
    }
    req.session = session;
    return true;
  }
}
