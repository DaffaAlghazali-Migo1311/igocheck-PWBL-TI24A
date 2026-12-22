import { Injectable } from '@nestjs/common';
import { found, guardDb } from '../common/db-error.js';
import {
  CreateDefectItemDto,
  UpdateDefectItemDto,
} from '../common/dto/igocheck.dto.js';
import { db } from '../prisma/db.js';

const DUPLICATE = 'Kode defect sudah ada';
const MISSING = 'Defect item tidak ditemukan';

@Injectable()
export class DefectService {
  create(dto: CreateDefectItemDto) {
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
    return found(row, MISSING);
  }

  async update(id: number, dto: UpdateDefectItemDto) {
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
    return found(row, MISSING);
  }

  async remove(id: number): Promise<void> {
    found(await db.orm.public.DefectItem.where({ id }).deleteFirst(), MISSING);
  }
}
