import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import {
  CreateDefectDto,
  EstimatePriceDto,
  UpdateDefectDto,
} from '../common/dto/igocheck.dto.js';
import { DefectService } from './defect.service.js';

@Controller('defects')
export class DefectController {
  constructor(private readonly defectService: DefectService) {}

  @Get()
  findAll() {
    return this.defectService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.defectService.findOne(id);
  }

  @Post()
  create(@Body() body: CreateDefectDto) {
    return this.defectService.create(body);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() body: UpdateDefectDto) {
    return this.defectService.update(id, body);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.defectService.remove(id);
  }

  @Post('estimate')
  @HttpCode(HttpStatus.OK)
  calculateEstimate(@Body() body: EstimatePriceDto) {
    return this.defectService.calculateEstimate(body.priceId, body.defectIds ?? []);
  }
}