import { Injectable } from '@nestjs/common';
import { found, guardDb } from '../common/db-error.js';
import {
  CreateIphoneModelDto,
  CreateIphonePriceDto,
  UpdateIphoneModelDto,
  UpdateIphonePriceDto,
} from '../common/dto/igocheck.dto.js';
import { db } from '../prisma/db.js';

const DUPLICATE_MODEL = 'Nama model iPhone sudah ada';
const DUPLICATE_PRICE = 'Harga untuk storage dan varian ini sudah ada';
const MISSING_MODEL = 'Model iPhone tidak ditemukan';
const MISSING_PRICE = 'Harga tidak ditemukan';

@Injectable()
export class IphoneService {
  create(dto: CreateIphoneModelDto) {
    return guardDb(
      db.orm.public.IphoneModel.create({
        name: dto.name.trim(),
        series: dto.series.trim(),
      }),
      DUPLICATE_MODEL,
    );
  }

  async findAll() {
    return await db.orm.public.IphoneModel.include('prices')
      .orderBy((m) => m.id.asc())
      .all();
  }

  async findOne(id: number) {
    const row = await db.orm.public.IphoneModel.include('prices')
      .where({ id })
      .first();
    return found(row, MISSING_MODEL);
  }

  async update(id: number, dto: UpdateIphoneModelDto) {
    const data = {
      ...(dto.name !== undefined && { name: dto.name.trim() }),
      ...(dto.series !== undefined && { series: dto.series.trim() }),
    };
    if (Object.keys(data).length === 0) return this.findOne(id);
    const row = await guardDb(
      db.orm.public.IphoneModel.where({ id }).updateFirst(data),
      DUPLICATE_MODEL,
    );
    return found(row, MISSING_MODEL);
  }

  async remove(id: number): Promise<void> {
    found(
      await db.orm.public.IphoneModel.where({ id }).deleteFirst(),
      MISSING_MODEL,
    );
  }

  async createPrice(modelId: number, dto: CreateIphonePriceDto) {
    await this.findOne(modelId);
    return await guardDb(
      db.orm.public.IphonePrice.create({
        modelId,
        storageGb: dto.storageGb,
        variant: dto.variant.trim(),
        price: dto.price,
      }),
      DUPLICATE_PRICE,
      MISSING_MODEL,
    );
  }

  async findPrices(modelId: number) {
    await this.findOne(modelId);
    return await db.orm.public.IphonePrice.where({ modelId })
      .orderBy((p) => p.storageGb.asc())
      .all();
  }

  async updatePrice(
    modelId: number,
    priceId: number,
    dto: UpdateIphonePriceDto,
  ) {
    const where = { id: priceId, modelId };
    const data = {
      ...(dto.storageGb !== undefined && { storageGb: dto.storageGb }),
      ...(dto.variant !== undefined && { variant: dto.variant.trim() }),
      ...(dto.price !== undefined && { price: dto.price }),
    };
    const row =
      Object.keys(data).length === 0
        ? await db.orm.public.IphonePrice.where(where).first()
        : await guardDb(
            db.orm.public.IphonePrice.where(where).updateFirst(data),
            DUPLICATE_PRICE,
          );
    return found(row, MISSING_PRICE);
  }

  async removePrice(modelId: number, priceId: number): Promise<void> {
    const where = { id: priceId, modelId };
    found(
      await db.orm.public.IphonePrice.where(where).deleteFirst(),
      MISSING_PRICE,
    );
  }
}
