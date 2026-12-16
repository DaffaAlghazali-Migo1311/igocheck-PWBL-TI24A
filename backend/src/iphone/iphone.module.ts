import { Module } from '@nestjs/common';
import { IphoneController } from './iphone.controller';
import { IphoneService } from './iphone.service';

@Module({
  controllers: [IphoneController],
  providers: [IphoneService],
  exports: [IphoneService],
})
export class IphoneModule {}
