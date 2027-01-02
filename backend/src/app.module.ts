import { AuthModule } from './auth/auth.module.js';
import { UsersModule } from './users/users.module.js';
import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { IphoneModule } from './iphone/iphone.module.js';
import { DefectModule } from './defect/defect.module.js';
import { AdminModule } from './admin/admin.module.js';

@Module({
  imports: [AuthModule, PrismaModule, IphoneModule, DefectModule, AdminModule, UsersModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
