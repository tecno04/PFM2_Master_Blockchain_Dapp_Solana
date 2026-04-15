import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { SolanaService } from '../solana/solana.service';
import { Product } from './entities/product.entity';
import { QueueJob, QueueJobStatus } from './entities/queue-job.entity';
import { ProductsService, PRODUCTS_QUEUE, REGISTER_PRODUCT_JOB } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { NotificationsService } from '../notifications/notifications.service';

interface ProductJobData extends CreateProductDto {
  batchId: string;
  batchTotal: number;
}

@Processor(PRODUCTS_QUEUE)
export class ProductsProcessor extends WorkerHost {
  private readonly logger = new Logger(ProductsProcessor.name);

  constructor(
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    @InjectRepository(QueueJob)
    private readonly queueJobRepo: Repository<QueueJob>,
    private readonly solanaService: SolanaService,
    private readonly productsService: ProductsService,
    private readonly notificationsService: NotificationsService,
  ) {
    super();
  }

  async process(job: Job<ProductJobData>): Promise<void> {
    if (job.name !== REGISTER_PRODUCT_JOB) return;

    const dto = job.data;
    const jobId = String(job.id);

    this.logger.log(`Processing job ${jobId} — product: "${dto.name}"`);

    await this.productsService.updateQueueJob(jobId, QueueJobStatus.PROCESSING);

    try {
      const txSignature = await this.solanaService.registerProduct(dto);
      const product = this.productRepo.create({ ...dto, txSignature });
      const savedProduct = await this.productRepo.save(product);

      await this.productsService.updateQueueJob(
        jobId,
        QueueJobStatus.DONE,
        savedProduct,
      );

      this.logger.log(`Job ${jobId} completed — tx: ${txSignature}`);
      await this.checkBatchComplete(dto);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(`Job ${jobId} failed: ${message}`);

      await this.productsService.updateQueueJob(
        jobId,
        QueueJobStatus.FAILED,
        undefined,
        message,
      );

      // Re-throw so BullMQ can apply the retry/backoff policy
      throw error;
    }
  }

  private async checkBatchComplete(dto: ProductJobData): Promise<void> {
    const { batchId, batchTotal, adminWallet } = dto;
    if (!batchId || batchTotal < 2 || !adminWallet) return;

    try {
      const finishedCount = await this.queueJobRepo.count({
        where: {
          batchId,
          status: In([QueueJobStatus.DONE, QueueJobStatus.FAILED]),
        },
      });

      if (finishedCount === batchTotal) {
        await this.notificationsService.create({
          title: 'Carga masiva completada',
          description: `Se procesaron ${batchTotal} productos correctamente en la blockchain.`,
          wallet: adminWallet,
        });
        this.logger.log(`Batch ${batchId} complete — notification sent to ${adminWallet}`);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(`checkBatchComplete failed for batch ${batchId}: ${message}`);
    }
  }
}
