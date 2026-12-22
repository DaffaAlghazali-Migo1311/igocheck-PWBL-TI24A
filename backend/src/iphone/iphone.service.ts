import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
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
  if (!err || typeof err !== 'object') return false;
  const e = err as { code?: string; cause?: { code?: string } };
  const code = e.code ?? e.cause?.code;
  return code === '23505' || code === 'P2002';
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
    const normalizedName = input.name.trim();
    const existing = (await this.database.orm.public.IphoneModel.where({
      name: normalizedName,
    }).first()) as IphoneModelRecord | null;

    if (existing) {
      throw new ConflictException(`Model iPhone "${normalizedName}" sudah ada.`);
    }

    try {
      return (await this.database.orm.public.IphoneModel.create({
        name: normalizedName,
        series: input.series.trim(),
      })) as IphoneModelRecord;
    } catch (err) {
      if (isUniqueConstraintError(err)) {
        throw new ConflictException(`Model iPhone "${normalizedName}" sudah ada.`);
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

    const nextName = input.name?.trim();
    if (nextName && nextName !== existing.name) {
      const duplicate = (await this.database.orm.public.IphoneModel.where({
        name: nextName,
      }).first()) as IphoneModelRecord | null;

      if (duplicate) {
        throw new ConflictException(`Model iPhone "${nextName}" sudah ada.`);
      }
    }

    const patchData: Partial<Pick<IphoneModelRecord, 'name' | 'series'>> = {};
    if (nextName !== undefined) patchData.name = nextName;
    if (input.series !== undefined) patchData.series = input.series.trim();

    try {
      await this.database.orm.public.IphoneModel.where({ id: modelId }).update(
        patchData,
      );
    } catch (err) {
      if (isUniqueConstraintError(err) && nextName !== undefined) {
        throw new ConflictException(`Model iPhone "${nextName}" sudah ada.`);
      }
      throw err;
    }

    const updated = (await this.database.orm.public.IphoneModel.where({
      id: modelId,
    }).first()) as IphoneModelRecord | null;

    if (!updated) {
      throw new NotFoundException(`Model iPhone dengan id ${modelId} tidak ditemukan.`);
    }

    return updated;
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

    const normalizedVariant = input.variant.trim();

    try {
      return (await this.database.orm.public.IphonePrice.create({
        modelId: input.modelId,
        storageGb: input.storageGb,
        variant: normalizedVariant,
        price: input.price,
      })) as IphonePriceRecord;
    } catch (err) {
      if (isUniqueConstraintError(err)) {
        throw new ConflictException(
          `Harga untuk modelId ${input.modelId}, storage ${input.storageGb}GB, varian "${normalizedVariant}" sudah ada.`,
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

    const nextVariant = input.variant?.trim();
    const patchData: Partial<Pick<IphonePriceRecord, 'storageGb' | 'variant' | 'price'>> = {};
    if (input.storageGb !== undefined) patchData.storageGb = input.storageGb;
    if (nextVariant !== undefined) patchData.variant = nextVariant;
    if (input.price !== undefined) patchData.price = input.price;

    const targetStorage = input.storageGb ?? existing.storageGb;
    const targetVariant = nextVariant ?? existing.variant;

    try {
      await this.database.orm.public.IphonePrice.where({ id: priceId }).update(
        patchData,
      );
    } catch (err) {
      if (isUniqueConstraintError(err)) {
        throw new ConflictException(
          `Harga untuk modelId ${existing.modelId}, storage ${targetStorage}GB, varian "${targetVariant}" sudah ada.`,
        );
      }
      throw err;
    }

    const updated = (await this.database.orm.public.IphonePrice.where({
      id: priceId,
    }).first()) as IphonePriceRecord | null;

    if (!updated) {
      throw new NotFoundException(`Data harga iPhone dengan id ${priceId} tidak ditemukan.`);
    }

    return updated;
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