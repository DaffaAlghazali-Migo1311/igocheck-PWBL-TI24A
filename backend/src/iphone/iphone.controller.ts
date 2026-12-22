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
  CreateIphoneModelDto,
  CreateIphonePriceDto,
  UpdateIphoneModelDto,
  UpdateIphonePriceDto,
} from '../common/dto/igocheck.dto.js';
import { IphoneService } from './iphone.service.js';

@Controller('iphones')
export class IphoneController {
  constructor(private readonly iphoneService: IphoneService) {}

  @Get()
  findAll() {
    return this.iphoneService.findAllModels();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.iphoneService.findModelWithPrices(id);
  }

  @Post('models')
  @HttpCode(HttpStatus.OK)
  createModel(@Body() body: CreateIphoneModelDto) {
    return this.iphoneService.createModel(body);
  }

  @Patch('models/:id')
  updateModel(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateIphoneModelDto,
  ) {
    return this.iphoneService.updateModel(id, body);
  }

  @Delete('models/:id')
  removeModel(@Param('id', ParseIntPipe) id: number) {
    return this.iphoneService.removeModel(id);
  }

  @Post('prices')
  createPrice(@Body() body: CreateIphonePriceDto) {
    return this.iphoneService.createPrice(body);
  }

  @Patch('prices/:priceId')
  updatePrice(
    @Param('priceId', ParseIntPipe) priceId: number,
    @Body() body: UpdateIphonePriceDto,
  ) {
    return this.iphoneService.updatePrice(priceId, body);
  }

  @Delete('prices/:priceId')
  removePrice(@Param('priceId', ParseIntPipe) priceId: number) {
    return this.iphoneService.removePrice(priceId);
  }
}