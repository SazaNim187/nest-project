import { Controller, Get, Post, Put, Delete, Param, Body } from '@nestjs/common';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  
  @Post()
  async createUser(
    @Body('username') username: string,
    @Body('password') password: string,
    @Body('role') role: string = 'user',
  ) {
    return this.usersService.createUser(username, password, role);
  }

  
  @Get()
  async getAllUsers() {
    return this.usersService.getAll();
  }

  
  @Get(':id')
  async getUserById(@Param('id') id: number) {
    return this.usersService.findById(Number(id));
  }

  
  @Put(':id')
  async updateUser(@Param('id') id: number, @Body() body: any) {
    return this.usersService.updateUser(Number(id), body);
  }

  
  @Delete(':id')
  async deleteUser(@Param('id') id: number) {
    return this.usersService.deleteUser(Number(id));
  }
}
