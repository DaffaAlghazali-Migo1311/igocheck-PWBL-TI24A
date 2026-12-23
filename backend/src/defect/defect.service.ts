import { Injectable, NotFoundException } from '@nestjs/common';
import { found, guardDb } from '../common/db-error.js';
import {
  CreateDefectDto,
  UpdateDefectDto,
} from '../common/dto/igocheck.dto.js';
import { db } from '../prisma/db.js';

const DUPLICATE = 'Kode defect sudah ada';
const missing = (id: number) => `Item defect dengan id ${id} tidak ditemukan.`;

@Injectable()
export class DefectService {
  create(dto: CreateDefectDto) {
    return guardDb(
      db.orm.public.DefectItem.create({
        code: dto.code.trim(),
        label: dto.label.trim(),
        deduction: dto.deduction,
        description: dto.description?.trim() || null,
      }),
      DUPLICATE,
    );
  }

  async findAll() {
    return await db.orm.public.DefectItem.orderBy((d) => d.id.asc()).all();
  }

  async findOne(id: number) {
    const row = await db.orm.public.DefectItem.where({ id }).first();
    return found(row, missing(id));
  }

  async update(id: number, dto: UpdateDefectDto) {
    const data = {
      ...(dto.code !== undefined && { code: dto.code.trim() }),
      ...(dto.label !== undefined && { label: dto.label.trim() }),
      ...(dto.deduction !== undefined && { deduction: dto.deduction }),
      ...(dto.description !== undefined && {
        description: dto.description?.trim() || null,
      }),
    };
    if (Object.keys(data).length === 0) return this.findOne(id);
    const row = await guardDb(
      db.orm.public.DefectItem.where({ id }).updateFirst(data),
      DUPLICATE,
    );
    return found(row, missing(id));
  }

  async remove(id: number) {
    const row = await db.orm.public.DefectItem.where({ id }).deleteFirst();
    return found(row, missing(id));
  }

  async estimate(priceId: number, defectIds: number[]) {
    const price = found(
      await db.orm.public.IphonePrice.where({ id: priceId }).first(),
      `Data harga iPhone dengan id ${priceId} tidak ditemukan.`,
    );
    const all = defectIds.length > 0 ? await this.findAll() : [];
    const defects = all.filter((item) => defectIds.includes(item.id));
    const unknown = defectIds.filter((id) => !defects.some((d) => d.id === id));
    if (unknown.length > 0) {
      throw new NotFoundException(
        `Item defect dengan id ${unknown.join(', ')} tidak ditemukan.`,
      );
    }
    const totalDeduction = defects.reduce((sum, d) => sum + d.deduction, 0);
    return {
      priceId: price.id,
      basePrice: price.price,
      totalDeduction,
      estimatedPrice: Math.max(0, price.price - totalDeduction),
      defects,
    };
  }
}
