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
  CreateIphoneModelDto,
  CreateIphonePriceDto,
  UpdateIphoneModelDto,
  UpdateIphonePriceDto,
} from '../common/dto/igocheck.dto.js';
import { IdPipe } from '../common/id.pipe.js';
import { IphoneService } from './iphone.service.js';

@Controller('iphone')
export class IphoneController {
  constructor(private readonly service: IphoneService) {}

  @Post()
  create(@Body() dto: CreateIphoneModelDto) {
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
  update(@Param('id', IdPipe) id: number, @Body() dto: UpdateIphoneModelDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', IdPipe) id: number) {
    return this.service.remove(id);
  }

  @Post(':id/prices')
  createPrice(
    @Param('id', IdPipe) id: number,
    @Body() dto: CreateIphonePriceDto,
  ) {
    return this.service.createPrice(id, dto);
  }

  @Get(':id/prices')
  findPrices(@Param('id', IdPipe) id: number) {
    return this.service.findPrices(id);
  }

  @Patch(':id/prices/:priceId')
  updatePrice(
    @Param('id', IdPipe) id: number,
    @Param('priceId', IdPipe) priceId: number,
    @Body() dto: UpdateIphonePriceDto,
  ) {
    return this.service.updatePrice(id, priceId, dto);
  }

  @Delete(':id/prices/:priceId')
  @HttpCode(204)
  removePrice(
    @Param('id', IdPipe) id: number,
    @Param('priceId', IdPipe) priceId: number,
  ) {
    return this.service.removePrice(id, priceId);
  }
}
