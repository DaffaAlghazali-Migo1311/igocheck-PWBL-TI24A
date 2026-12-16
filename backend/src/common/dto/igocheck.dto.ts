import { Type } from 'class-transformer';
import {
  ArrayUnique,
  IsArray,
  IsEmail,
  IsInt,
  IsOptional,
  IsString,
  Min,
  MinLength,
} from 'class-validator';

export class CreateAdminDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(6)
  password!: string;

  @IsString()
  name!: string;
}

export class UpdateAdminDto {
  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  @MinLength(6)
  password?: string;

  @IsOptional()
  @IsString()
  name?: string;
}

export class CreateIphoneModelDto {
  @IsString()
  name!: string;

  @IsString()
  series!: string;
}

export class UpdateIphoneModelDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  series?: string;
}

export class CreateIphonePriceDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  modelId!: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  storageGb!: number;

  @IsString()
  variant!: string;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  price!: number;
}

export class UpdateIphonePriceDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  storageGb?: number;

  @IsOptional()
  @IsString()
  variant?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  price?: number;
}

export class CreateDefectDto {
  @IsString()
  code!: string;

  @IsString()
  label!: string;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  deduction!: number;

  @IsOptional()
  @IsString()
  description?: string;
}

export class UpdateDefectDto {
  @IsOptional()
  @IsString()
  code?: string;

  @IsOptional()
  @IsString()
  label?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  deduction?: number;

  @IsOptional()
  @IsString()
  description?: string;
}

export class EstimatePriceDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  priceId!: number;

  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @Type(() => Number)
  @IsInt({ each: true })
  defectIds?: number[];
}
