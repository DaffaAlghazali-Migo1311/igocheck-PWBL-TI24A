import { Global, Inject, Module, OnModuleDestroy } from '@nestjs/common';
import { db } from './db.js';

export const PRISMA_DB = 'PRISMA_DB';
export type PrismaDb = typeof db;

@Global()
@Module({
  providers: [
    {
      provide: PRISMA_DB,
      useValue: db,
    },
  ],
  exports: [PRISMA_DB],
})
export class PrismaModule implements OnModuleDestroy {
  constructor(@Inject(PRISMA_DB) private readonly database: PrismaDb) {}

  async onModuleDestroy(): Promise<void> {
    await this.database.close();
  }
}
