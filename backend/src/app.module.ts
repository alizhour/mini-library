import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AuthModule } from './auth/auth.module';
import { BooksModule } from './books/books.module';
import { InventoryModule } from './inventory/inventory.module';

@Module({
  imports: [AuthModule, BooksModule, InventoryModule],
  controllers: [AppController],
  providers: [],
})
export class AppModule {}
