import { Module } from '@nestjs/common';
import { DefectController } from './defect.controller.js';
import { DefectService } from './defect.service.js';

@Module({
  controllers: [DefectController],
  providers: [DefectService],
})
export class DefectModule {}
