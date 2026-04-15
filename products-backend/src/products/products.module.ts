import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bullmq';
import { ProductsController } from './products.controller';
import { ProductsService, PRODUCTS_QUEUE } from './products.service';
import { ProductsProcessor } from './products.processor';
import { Product } from './entities/product.entity';
import { QueueJob } from './entities/queue-job.entity';
import { SolanaModule } from '../solana/solana.module';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Product, QueueJob]),
    BullModule.registerQueue({ name: PRODUCTS_QUEUE }),
    SolanaModule,
    NotificationsModule,
  ],
  controllers: [ProductsController],
  providers: [ProductsService, ProductsProcessor],
})
export class ProductsModule {}
