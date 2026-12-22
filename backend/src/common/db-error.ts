import { ConflictException, NotFoundException } from '@nestjs/common';

// 23505 = unique_violation, 23503 = foreign_key_violation
function hasCode(error: unknown, codes: string[]): boolean {
  let current: unknown = error;
  for (let depth = 0; depth < 5 && current; depth++) {
    const e = current as {
      code?: unknown;
      sqlState?: unknown;
      cause?: unknown;
    };
    if (codes.includes(String(e.sqlState)) || codes.includes(String(e.code))) {
      return true;
    }
    current = e.cause;
  }
  return false;
}

export async function guardDb<T>(
  query: PromiseLike<T>,
  conflictMessage: string,
  missingParentMessage = 'Data terkait tidak ditemukan',
): Promise<T> {
  try {
    return await query;
  } catch (error) {
    if (hasCode(error, ['23505', 'P2002'])) {
      throw new ConflictException(conflictMessage);
    }
    if (hasCode(error, ['23503', 'P2003'])) {
      throw new NotFoundException(missingParentMessage);
    }
    throw error;
  }
}

export function found<T>(row: T | null | undefined, message: string): T {
  if (row === null || row === undefined) {
    throw new NotFoundException(message);
  }
  return row;
}
