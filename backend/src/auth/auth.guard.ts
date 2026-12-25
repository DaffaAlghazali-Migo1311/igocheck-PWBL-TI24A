import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { readToken } from './token.js';

// Aktif hanya jika AUTH_REQUIRED=true di .env
@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    if (process.env['AUTH_REQUIRED'] !== 'true') return true;
    const req = context.switchToHttp().getRequest<{
      method: string;
      path: string;
      headers: { authorization?: string };
    }>();
    const path = req.path.toLowerCase().replace(/\/+$/, '');
    const open =
      path.startsWith('/auth/') ||
      path === '/defects/estimate' ||
      (['GET', 'HEAD', 'OPTIONS'].includes(req.method) &&
        !path.startsWith('/admins'));
    if (open) return true;
    const session = readToken(req.headers.authorization);
    if (!session) throw new UnauthorizedException('Silakan login dulu');
    if (session.role !== 'admin') {
      throw new ForbiddenException('Khusus admin');
    }
    return true;
  }
}
