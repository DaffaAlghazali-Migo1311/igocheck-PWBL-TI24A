import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';

@Injectable()
export class IdPipe implements PipeTransform<string, number> {
  transform(value: string): number {
    const id = Number(value);
    if (!/^\d+$/.test(value) || id < 1 || id > 2147483647) {
      throw new BadRequestException('ID harus bilangan bulat positif');
    }
    return id;
  }
}
