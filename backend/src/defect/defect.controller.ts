import { Body, Controller, Get, Param, ParseIntPipe, Post } from '@nestjs/common';
import { DefectService } from './defect.service';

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

  @Post('estimate')
  calculateEstimate(
    @Body() body: { priceId: number; defectIds?: number[] },
  ) {
    return this.defectService.calculateEstimate(body.priceId, body.defectIds ?? []);
  }
}
