import {
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
  ValidateIf,
} from 'class-validator';
import { RegisterDto } from '../auth/auth.dto.js';

// Boleh tidak dikirim, tetapi null tetap ditolak.
const Optional = () => ValidateIf((_, value) => value !== undefined);

export class CreateAccountDto extends RegisterDto {
  @IsIn(['admin', 'user'])
  role: 'admin' | 'user';
}

export class UpdateAccountDto {
  @Optional()
  @IsEmail()
  email?: string;

  @Optional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name?: string;

  @Optional()
  @IsString()
  @MinLength(6)
  @MaxLength(128)
  password?: string;
}
