import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import {
  CreateDefectDto,
  EstimatePriceDto,
  UpdateDefectDto,
} from '../common/dto/igocheck.dto.js';
import { IdPipe } from '../common/id.pipe.js';
import { DefectService } from './defect.service.js';

@Controller('defects')
export class DefectController {
  constructor(private readonly service: DefectService) {}

  @Post()
  create(@Body() dto: CreateDefectDto) {
    return this.service.create(dto);
  }

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  findOne(@Param('id', IdPipe) id: number) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  update(@Param('id', IdPipe) id: number, @Body() dto: UpdateDefectDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', IdPipe) id: number) {
    return this.service.remove(id);
  }

  @Post('estimate')
  @HttpCode(200)
  estimate(@Body() dto: EstimatePriceDto) {
    return this.service.estimate(dto.priceId, dto.defectIds ?? []);
  }
}
