import { Transform, TransformFnParams, Type } from 'class-transformer';
import {
  ArrayUnique,
  IsArray,
  IsEmail,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateIf,
} from 'class-validator';

const MAX_INT = 2147483647;

const trim = ({ value }: TransformFnParams): unknown =>
  typeof value === 'string' ? value.trim() : value;

// Boleh tidak dikirim, tetapi null tetap ditolak.
const Optional = () => ValidateIf((_, value) => value !== undefined);

export class CreateAdminDto {
  @IsEmail()
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(254)
  email: string;

  @IsString()
  @MinLength(6)
  @MaxLength(128)
  password: string;

  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;
}

export class UpdateAdminDto {
  @IsEmail()
  @Optional()
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(254)
  email?: string;

  @Optional()
  @IsString()
  @MinLength(6)
  @MaxLength(128)
  password?: string;

  @Optional()
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name?: string;
}

export class CreateIphoneModelDto {
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  series: string;
}

export class UpdateIphoneModelDto {
  @Optional()
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name?: string;

  @Optional()
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  series?: string;

  // Gambar kecil dalam bentuk data URL. Kirim null untuk menghapus.
  @IsOptional()
  @IsString()
  @MaxLength(90000)
  @Matches(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/)
  image?: string | null;
}

export class CreateIphonePriceDto {
  @IsInt()
  @Min(1)
  @Max(MAX_INT)
  modelId: number;

  @IsInt()
  @Min(1)
  @Max(MAX_INT)
  storageGb: number;

  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  variant: string;

  @IsInt()
  @Min(0)
  @Max(MAX_INT)
  price: number;
}

export class UpdateIphonePriceDto {
  @Optional()
  @IsInt()
  @Min(1)
  @Max(MAX_INT)
  storageGb?: number;

  @Optional()
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  variant?: string;

  @Optional()
  @IsInt()
  @Min(0)
  @Max(MAX_INT)
  price?: number;
}

export class CreateDefectDto {
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  code: string;

  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  label: string;

  @IsInt()
  @Min(0)
  @Max(MAX_INT)
  deduction: number;

  @Transform(trim)
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string | null;
}

export class UpdateDefectDto {
  @Optional()
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  code?: string;

  @Optional()
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  label?: string;

  @Optional()
  @IsInt()
  @Min(0)
  @Max(MAX_INT)
  deduction?: number;

  @Transform(trim)
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string | null;
}

export class EstimatePriceDto {
  @IsInt()
  @Min(1)
  @Max(MAX_INT)
  priceId: number;

  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @Type(() => Number)
  @IsInt({ each: true })
  @Min(1, { each: true })
  @Max(MAX_INT, { each: true })
  defectIds?: number[];
}
