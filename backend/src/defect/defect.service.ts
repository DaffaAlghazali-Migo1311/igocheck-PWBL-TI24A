import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { PRISMA_DB, type PrismaDb } from '../prisma/prisma.module';

@Injectable()
export class DefectService {
  constructor(@Inject(PRISMA_DB) private readonly database: PrismaDb) {}

  async findAll() {
    return this.database.defectItem.findMany({
      orderBy: { id: 'asc' },
    });
  }

  async findOne(id: number) {
    const defect = await this.database.defectItem.findUnique({
      where: { id },
    });

    if (!defect) {
      throw new NotFoundException(`Item defect dengan id ${id} tidak ditemukan.`);
    }

    return defect;
  }

  async calculateEstimate(priceId: number, defectIds: number[]) {
    const priceRecord = await this.database.iphonePrice.findUnique({
      where: { id: priceId },
    });

    if (!priceRecord) {
      throw new NotFoundException(`Data harga iPhone dengan id ${priceId} tidak ditemukan.`);
    }

    const uniqueDefectIds = [...new Set(defectIds)];
    const defects =
      uniqueDefectIds.length > 0
        ? await this.database.defectItem.findMany({
            where: { id: { in: uniqueDefectIds } },
            orderBy: { id: 'asc' },
          })
        : [];

    const totalDeduction = defects.reduce((acc, item) => acc + item.deduction, 0);
    const estimatedPrice = Math.max(0, priceRecord.price - totalDeduction);

    return {
      priceId: priceRecord.id,
      basePrice: priceRecord.price,
      totalDeduction,
      estimatedPrice,
      defects,
    };
  }
}
