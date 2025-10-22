import { Controller, Get, Post, Body, Param, Put, Delete, ParseIntPipe } from '@nestjs/common';
import { PositionsService } from './positions.service';

@Controller('positions')
export class PositionsController {
  constructor(private readonly positionsService: PositionsService) {}

  @Post()
  async create(
    @Body('position_name') position_name: string,
    @Body('position_code') position_code: string,
  ) {
    return this.positionsService.create(position_name, position_code);
  }

  @Get()
  async findAll() {
    return this.positionsService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.positionsService.findOne(id);
  }

  @Put(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body('position_name') position_name?: string,
    @Body('position_code') position_code?: string,
  ) {
    return this.positionsService.update(id, position_name, position_code);
  }

  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number) {
    return this.positionsService.delete(id);
  }
}
