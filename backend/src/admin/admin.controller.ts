import { Body, Controller, Get, Param, ParseIntPipe, Post } from '@nestjs/common';
import { CreateAdminDto } from '../common/dto/igocheck.dto';
import { AdminService } from './admin.service';

@Controller('admins')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get()
  findAll() {
    return this.adminService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.adminService.findOne(id);
  }

  @Post()
  create(@Body() body: CreateAdminDto) {
    return this.adminService.create(body);
  }
}
