import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { IphoneModule } from './iphone/iphone.module';
import { DefectModule } from './defect/defect.module';

@Module({
  imports: [PrismaModule, IphoneModule, DefectModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
