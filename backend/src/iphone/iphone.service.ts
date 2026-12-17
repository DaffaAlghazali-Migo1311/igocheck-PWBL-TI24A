import { ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { PRISMA_DB, type PrismaDb } from '../prisma/prisma.module.js';

type IphoneModelRecord = {
  id: number;
  name: string;
  series: string;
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
export class IphoneService {
  constructor(@Inject(PRISMA_DB) private readonly database: PrismaDb) {}

  async findAllModels() {
    return (await this.database.orm.public.IphoneModel.all()) as IphoneModelRecord[];
  }

  async findModelWithPrices(modelId: number) {
    const model = (await this.database.orm.public.IphoneModel.where({
      id: modelId,
    }).first()) as IphoneModelRecord | null;

    if (!model) {
      throw new NotFoundException(`Model iPhone dengan id ${modelId} tidak ditemukan.`);
    }

    const prices = (await this.database.orm.public.IphonePrice.where({
      modelId,
    }).all()) as IphonePriceRecord[];

    return {
      ...model,
      prices,
    };
  }

  async createModel(input: { name: string; series: string }) {
    const existing = (await this.database.orm.public.IphoneModel.where({
      name: input.name,
    }).first()) as IphoneModelRecord | null;

    if (existing) {
      throw new ConflictException(`Model iPhone "${input.name}" sudah ada.`);
    }

    try {
      return (await this.database.orm.public.IphoneModel.create({
        name: input.name,
        series: input.series,
      })) as IphoneModelRecord;
    } catch (err) {
      if (isUniqueConstraintError(err)) {
        throw new ConflictException(`Model iPhone "${input.name}" sudah ada.`);
      }
      throw err;
    }
  }

  async updateModel(modelId: number, input: { name?: string; series?: string }) {
    const existing = (await this.database.orm.public.IphoneModel.where({
      id: modelId,
    }).first()) as IphoneModelRecord | null;

    if (!existing) {
      throw new NotFoundException(`Model iPhone dengan id ${modelId} tidak ditemukan.`);
    }

    if (input.name && input.name !== existing.name) {
      const duplicate = (await this.database.orm.public.IphoneModel.where({
        name: input.name,
      }).first()) as IphoneModelRecord | null;

      if (duplicate) {
        throw new ConflictException(`Model iPhone "${input.name}" sudah ada.`);
      }
    }

    const patchData: Partial<Pick<IphoneModelRecord, 'name' | 'series'>> = {};
    if (input.name !== undefined) patchData.name = input.name;
    if (input.series !== undefined) patchData.series = input.series;

    try {
      return (await this.database.orm.public.IphoneModel.where({ id: modelId }).update(
        patchData,
      )) as IphoneModelRecord;
    } catch (err) {
      if (isUniqueConstraintError(err) && input.name !== undefined) {
        throw new ConflictException(`Model iPhone "${input.name}" sudah ada.`);
      }
      throw err;
    }
  }

  async removeModel(modelId: number) {
    const existing = (await this.database.orm.public.IphoneModel.where({
      id: modelId,
    }).first()) as IphoneModelRecord | null;

    if (!existing) {
      throw new NotFoundException(`Model iPhone dengan id ${modelId} tidak ditemukan.`);
    }

    await this.database.orm.public.IphonePrice.where({ modelId }).delete();
    await this.database.orm.public.IphoneModel.where({ id: modelId }).delete();

    return { deleted: true, model: existing };
  }

  async createPrice(input: {
    modelId: number;
    storageGb: number;
    variant: string;
    price: number;
  }) {
    const model = (await this.database.orm.public.IphoneModel.where({
      id: input.modelId,
    }).first()) as IphoneModelRecord | null;

    if (!model) {
      throw new NotFoundException(`Model iPhone dengan id ${input.modelId} tidak ditemukan.`);
    }

    try {
      return (await this.database.orm.public.IphonePrice.create({
        modelId: input.modelId,
        storageGb: input.storageGb,
        variant: input.variant,
        price: input.price,
      })) as IphonePriceRecord;
    } catch (err) {
      if (isUniqueConstraintError(err)) {
        throw new ConflictException(
          `Harga untuk modelId ${input.modelId}, storage ${input.storageGb}GB, varian "${input.variant}" sudah ada.`,
        );
      }
      throw err;
    }
  }

  async updatePrice(
    priceId: number,
    input: { storageGb?: number; variant?: string; price?: number },
  ) {
    const existing = (await this.database.orm.public.IphonePrice.where({
      id: priceId,
    }).first()) as IphonePriceRecord | null;

    if (!existing) {
      throw new NotFoundException(`Data harga iPhone dengan id ${priceId} tidak ditemukan.`);
    }

    const patchData: Partial<Pick<IphonePriceRecord, 'storageGb' | 'variant' | 'price'>> = {};
    if (input.storageGb !== undefined) patchData.storageGb = input.storageGb;
    if (input.variant !== undefined) patchData.variant = input.variant;
    if (input.price !== undefined) patchData.price = input.price;

    const targetStorage = input.storageGb ?? existing.storageGb;
    const targetVariant = input.variant ?? existing.variant;

    try {
      return (await this.database.orm.public.IphonePrice.where({ id: priceId }).update(
        patchData,
      )) as IphonePriceRecord;
    } catch (err) {
      if (isUniqueConstraintError(err)) {
        throw new ConflictException(
          `Harga untuk modelId ${existing.modelId}, storage ${targetStorage}GB, varian "${targetVariant}" sudah ada.`,
        );
      }
      throw err;
    }
  }

  async removePrice(priceId: number) {
    const existing = (await this.database.orm.public.IphonePrice.where({
      id: priceId,
    }).first()) as IphonePriceRecord | null;

    if (!existing) {
      throw new NotFoundException(`Data harga iPhone dengan id ${priceId} tidak ditemukan.`);
    }

    await this.database.orm.public.IphonePrice.where({ id: priceId }).delete();
    return { deleted: true, price: existing };
  }
}