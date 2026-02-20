import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { BooksService } from './books.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';
import { CheckOutDto } from './dto/check-out.dto';

@Controller('books')
@UseGuards(JwtAuthGuard)
export class BooksController {
  constructor(private readonly booksService: BooksService) {}

  @Get()
  findAll(@Query('search') search?: string) {
    return this.booksService.findAll(search);
  }

  @Get('stats')
  getStats() {
    return this.booksService.getStats();
  }

  @Get('ai/due-alerts')
  getDueAlerts() {
    return this.booksService.getDueAlerts();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.booksService.findOne(id);
  }

  @Post()
  @UseGuards(RolesGuard)
  @Roles('admin')
  create(@Body() dto: CreateBookDto) {
    return this.booksService.create(dto);
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles('admin')
  update(@Param('id') id: string, @Body() dto: UpdateBookDto) {
    return this.booksService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles('admin')
  remove(@Param('id') id: string) {
    this.booksService.remove(id);
    return { success: true };
  }

  @Patch(':id/check-out')
  @UseGuards(RolesGuard)
  @Roles('admin')
  checkOut(@Param('id') id: string, @Body() dto: CheckOutDto) {
    return this.booksService.checkOut(id, dto);
  }

  @Patch(':id/check-in')
  @UseGuards(RolesGuard)
  @Roles('admin')
  checkIn(@Param('id') id: string) {
    return this.booksService.checkIn(id);
  }
}
