import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AuthController } from './auth.controller.js';
import { AdminGuard } from './auth.guard.js';

@Module({
  controllers: [AuthController],
  providers: [{ provide: APP_GUARD, useClass: AdminGuard }],
})
export class AuthModule {}
