import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { PRISMA_DB, type PrismaDb } from '../prisma/prisma.module';

@Injectable()
export class IphoneService {
  constructor(@Inject(PRISMA_DB) private readonly database: PrismaDb) {}

  async findAllModels() {
    return this.database.iphoneModel.findMany({
      orderBy: { id: 'asc' },
    });
  }

  async findModelWithPrices(modelId: number) {
    const model = await this.database.iphoneModel.findUnique({
      where: { id: modelId },
    });

    if (!model) {
      throw new NotFoundException(`Model iPhone dengan id ${modelId} tidak ditemukan.`);
    }

    const prices = await this.database.iphonePrice.findMany({
      where: { modelId },
      orderBy: [{ storageGb: 'asc' }, { id: 'asc' }],
    });

    return {
      ...model,
      prices,
    };
  }
}
