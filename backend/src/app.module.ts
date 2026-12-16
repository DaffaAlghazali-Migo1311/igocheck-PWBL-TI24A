import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { IphoneModule } from './iphone/iphone.module';

@Module({
  imports: [PrismaModule, IphoneModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
