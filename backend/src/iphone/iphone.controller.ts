import {
  Body,
  Controller,
  Delete,
  Get,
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

@Controller('iphones')
export class IphoneController {
  constructor(private readonly service: IphoneService) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  findOne(@Param('id', IdPipe) id: number) {
    return this.service.findOne(id);
  }

  @Post('models')
  createModel(@Body() dto: CreateIphoneModelDto) {
    return this.service.createModel(dto);
  }

  @Patch('models/:id')
  updateModel(
    @Param('id', IdPipe) id: number,
    @Body() dto: UpdateIphoneModelDto,
  ) {
    return this.service.updateModel(id, dto);
  }

  @Delete('models/:id')
  removeModel(@Param('id', IdPipe) id: number) {
    return this.service.removeModel(id);
  }

  @Post('prices')
  createPrice(@Body() dto: CreateIphonePriceDto) {
    return this.service.createPrice(dto);
  }

  @Patch('prices/:priceId')
  updatePrice(
    @Param('priceId', IdPipe) priceId: number,
    @Body() dto: UpdateIphonePriceDto,
  ) {
    return this.service.updatePrice(priceId, dto);
  }

  @Delete('prices/:priceId')
  removePrice(@Param('priceId', IdPipe) priceId: number) {
    return this.service.removePrice(priceId);
  }
}
