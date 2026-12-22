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
  CreateDefectItemDto,
  UpdateDefectItemDto,
} from '../common/dto/igocheck.dto.js';
import { IdPipe } from '../common/id.pipe.js';
import { DefectService } from './defect.service.js';

@Controller('defect')
export class DefectController {
  constructor(private readonly service: DefectService) {}

  @Post()
  create(@Body() dto: CreateDefectItemDto) {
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
  update(@Param('id', IdPipe) id: number, @Body() dto: UpdateDefectItemDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', IdPipe) id: number) {
    return this.service.remove(id);
  }
}
