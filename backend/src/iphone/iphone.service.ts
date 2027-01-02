import { Injectable } from '@nestjs/common';
import { found, guardDb } from '../common/db-error.js';
import {
  CreateIphoneModelDto,
  CreateIphonePriceDto,
  UpdateIphoneModelDto,
  UpdateIphonePriceDto,
} from '../common/dto/igocheck.dto.js';
import { db } from '../prisma/db.js';

const missingModel = (id: number) =>
  `Model iPhone dengan id ${id} tidak ditemukan.`;
const missingPrice = (id: number) =>
  `Data harga iPhone dengan id ${id} tidak ditemukan.`;
const duplicateModel = 'Model iPhone dengan nama tersebut sudah ada.';
const duplicatePrice =
  'Harga untuk model, storage, dan varian tersebut sudah ada.';

@Injectable()
export class IphoneService {
  async findAll() {
    return await db.orm.public.IphoneModel.orderBy((m) => m.id.asc()).all();
  }

  async findOne(id: number) {
    const row = await db.orm.public.IphoneModel.include('prices')
      .where({ id })
      .first();
    return found(row, missingModel(id));
  }

  createModel(dto: CreateIphoneModelDto) {
    return guardDb(
      db.orm.public.IphoneModel.create({
        name: dto.name.trim(),
        series: dto.series.trim(),
      }),
      duplicateModel,
    );
  }

  async updateModel(id: number, dto: UpdateIphoneModelDto) {
    const data = {
      ...(dto.name !== undefined && { name: dto.name.trim() }),
      ...(dto.series !== undefined && { series: dto.series.trim() }),
      ...(dto.image !== undefined && { image: dto.image }),
    };
    const row =
      Object.keys(data).length === 0
        ? await db.orm.public.IphoneModel.where({ id }).first()
        : await guardDb(
            db.orm.public.IphoneModel.where({ id }).updateFirst(data),
            duplicateModel,
          );
    return found(row, missingModel(id));
  }

  async removeModel(id: number) {
    // Harga ikut terhapus lewat onDelete: Cascade
    const row = await db.orm.public.IphoneModel.where({ id }).deleteFirst();
    return { deleted: true, model: found(row, missingModel(id)) };
  }

  async createPrice(dto: CreateIphonePriceDto) {
    const { modelId } = dto;
    found(
      await db.orm.public.IphoneModel.where({ id: modelId }).first(),
      missingModel(modelId),
    );
    return await guardDb(
      db.orm.public.IphonePrice.create({
        modelId,
        storageGb: dto.storageGb,
        variant: dto.variant.trim().toUpperCase(),
        price: dto.price,
      }),
      duplicatePrice,
      missingModel(modelId),
    );
  }

  async updatePrice(id: number, dto: UpdateIphonePriceDto) {
    const data = {
      ...(dto.storageGb !== undefined && { storageGb: dto.storageGb }),
      ...(dto.variant !== undefined && { variant: dto.variant.trim().toUpperCase() }),
      ...(dto.price !== undefined && { price: dto.price }),
    };
    const row =
      Object.keys(data).length === 0
        ? await db.orm.public.IphonePrice.where({ id }).first()
        : await guardDb(
            db.orm.public.IphonePrice.where({ id }).updateFirst(data),
            duplicatePrice,
          );
    return found(row, missingPrice(id));
  }

  async removePrice(id: number) {
    const row = await db.orm.public.IphonePrice.where({ id }).deleteFirst();
    return { deleted: true, price: found(row, missingPrice(id)) };
  }
}
