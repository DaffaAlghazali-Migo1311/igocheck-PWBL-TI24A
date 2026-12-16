import { Module } from '@nestjs/common';
import { IphoneController } from './iphone.controller.js';
import { IphoneService } from './iphone.service.js';

@Module({
  controllers: [IphoneController],
  providers: [IphoneService],
  exports: [IphoneService],
})
export class IphoneModule {}
