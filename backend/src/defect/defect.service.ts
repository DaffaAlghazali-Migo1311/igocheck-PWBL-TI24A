import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PRISMA_DB, type PrismaDb } from '../prisma/prisma.module.js';

type DefectRecord = {
  id: number;
  code: string;
  label: string;
  deduction: number;
  description: string | null;
  createdAt: Date;
  updatedAt: Date;
};

type IphonePriceRecord = {
  id: number;
  modelId: number;
  storageGb: number;
  variant: string;
  price: number;
  createdAt: Date;
  updatedAt: Date;
};

function isUniqueConstraintError(err: unknown): boolean {
  const e = err as { code?: string; cause?: { code?: string } };
  return e?.code === '23505' || e?.cause?.code === '23505';
}

@Injectable()
export class DefectService {
  constructor(@Inject(PRISMA_DB) private readonly database: PrismaDb) {}

  async findAll() {
    return (await this.database.orm.public.DefectItem.all()) as DefectRecord[];
  }

  async findOne(id: number) {
    const defect = (await this.database.orm.public.DefectItem.where({
      id,
    }).first()) as DefectRecord | null;

    if (!defect) {
      throw new NotFoundException(`Item defect dengan id ${id} tidak ditemukan.`);
    }

    return defect;
  }

  async create(input: {
    code: string;
    label: string;
    deduction: number;
    description?: string;
  }) {
    try {
      return (await this.database.orm.public.DefectItem.create({
        code: input.code,
        label: input.label,
        deduction: input.deduction,
        description: input.description ?? null,
      })) as DefectRecord;
    } catch (err) {
      if (isUniqueConstraintError(err)) {
        throw new ConflictException(`Item defect dengan kode "${input.code}" sudah ada.`);
      }
      throw err;
    }
  }

  async update(
    id: number,
    input: { code?: string; label?: string; deduction?: number; description?: string },
  ) {
    await this.findOne(id);

    const patchData: Partial<
      Pick<DefectRecord, 'code' | 'label' | 'deduction' | 'description'>
    > = {};
    if (input.code !== undefined) patchData.code = input.code;
    if (input.label !== undefined) patchData.label = input.label;
    if (input.deduction !== undefined) patchData.deduction = input.deduction;
    if (input.description !== undefined) patchData.description = input.description;

    try {
      return (await this.database.orm.public.DefectItem.where({ id }).update(
        patchData,
      )) as DefectRecord;
    } catch (err) {
      if (isUniqueConstraintError(err) && input.code !== undefined) {
        throw new ConflictException(`Item defect dengan kode "${input.code}" sudah ada.`);
      }
      throw err;
    }
  }

  async remove(id: number) {
    await this.findOne(id);
    return await this.database.orm.public.DefectItem.where({ id }).delete();
  }

  async calculateEstimate(priceId: number, defectIds: number[]) {
    const priceRecord = (await this.database.orm.public.IphonePrice.where({
      id: priceId,
    }).first()) as IphonePriceRecord | null;

    if (!priceRecord) {
      throw new NotFoundException(`Data harga iPhone dengan id ${priceId} tidak ditemukan.`);
    }

    const uniqueDefectIds = [...new Set(defectIds)];
    const allDefects =
      uniqueDefectIds.length > 0
        ? ((await this.database.orm.public.DefectItem.all()) as DefectRecord[])
        : [];

    const defects = allDefects.filter((item: DefectRecord) =>
      uniqueDefectIds.includes(item.id),
    );

    const foundIds = new Set(defects.map((item: DefectRecord) => item.id));
    const missingDefectIds = uniqueDefectIds.filter((id: number) => !foundIds.has(id));

    if (missingDefectIds.length > 0) {
      throw new NotFoundException(
        `Item defect dengan id ${missingDefectIds.join(', ')} tidak ditemukan.`,
      );
    }

    const totalDeduction = defects.reduce(
      (acc: number, item: DefectRecord) => acc + item.deduction,
      0,
    );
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
