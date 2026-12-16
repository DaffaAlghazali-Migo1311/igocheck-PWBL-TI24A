import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { IphoneService } from './iphone.service';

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
}
