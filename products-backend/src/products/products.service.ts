import {
  Injectable,
  Logger,
  ConflictException,
  InternalServerErrorException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { SolanaService, OnChainProduct } from '../solana/solana.service';
import { Product } from './entities/product.entity';
import { QueueJob, QueueJobStatus } from './entities/queue-job.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { BulkCreateProductsDto } from './dto/bulk-create-products.dto';
import {
  CreateProductResponse,
  BulkEnqueueResponse,
} from './interfaces/product-responses.interface';

export const PRODUCTS_QUEUE = 'products';
export const REGISTER_PRODUCT_JOB = 'register-product';

@Injectable()
export class ProductsService {
  private readonly logger = new Logger(ProductsService.name);

  constructor(
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    @InjectRepository(QueueJob)
    private readonly queueJobRepo: Repository<QueueJob>,
    @InjectQueue(PRODUCTS_QUEUE)
    private readonly productsQueue: Queue<CreateProductDto>,
    private readonly solanaService: SolanaService,
  ) {}

  async getProducts(): Promise<OnChainProduct[]> {
    await this.ensureRpcAvailable();
    return this.solanaService.getProducts();
  }

  private async ensureRpcAvailable(): Promise<void> {
    try {
      const health = await this.solanaService.checkRpcHealth();
      if (health.status !== 200) {
        throw new Error(health.message);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(`RPC health check failed: ${message}`);
      throw new UnprocessableEntityException(`Solana RPC is unavailable: ${message}`);
    }
  }

  async createProduct(dto: CreateProductDto): Promise<CreateProductResponse> {
    await this.ensureRpcAvailable();
    const exists = await this.productRepo.findOneBy({ productId: dto.productId });
    if (exists) {
      throw new ConflictException(`Product with productId ${dto.productId} already exists`);
    }

    try {
      const { adminWallet: _, ...productData } = dto;
      const txSignature = await this.solanaService.registerProduct(productData);
      const product = this.productRepo.create({ ...productData, txSignature });
      await this.productRepo.save(product);

      return { status: 201, message: 'Producto creado correctamente' };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(`registerProduct failed: ${message}`);
      throw new InternalServerErrorException(`On-chain transaction failed: ${message}`);
    }
  }

  async bulkCreateProducts(dto: BulkCreateProductsDto): Promise<BulkEnqueueResponse> {
    await this.ensureRpcAvailable();
    const savedJobs: { jobId: string; productName: string }[] = [];
    const batchId = crypto.randomUUID();
    const batchTotal = dto.products.length;

    for (const productDto of dto.products) {
      const jobData = { ...productDto, adminWallet: dto.adminWallet, batchId, batchTotal };
      const bullJob = await this.productsQueue.add(
        REGISTER_PRODUCT_JOB,
        jobData,
        { attempts: 3, backoff: { type: 'exponential', delay: 2000 } },
      );

      const queueJob = this.queueJobRepo.create({
        jobId: String(bullJob.id),
        status: QueueJobStatus.PENDING,
        productName: productDto.name,
        wallet: productDto.wallet,
        batchId,
        batchTotal,
        adminWallet: dto.adminWallet,
      });

      await this.queueJobRepo.save(queueJob);
      savedJobs.push({ jobId: String(bullJob.id), productName: productDto.name });
    }

    this.logger.log(`Enqueued ${savedJobs.length} product jobs`);

    return {
      status: 202,
      message: 'Productos encolados correctamente',
      enqueuedCount: savedJobs.length,
      jobs: savedJobs,
    };
  }

  async updateQueueJob(
    jobId: string,
    status: QueueJobStatus,
    product?: Product,
    errorMessage?: string,
  ): Promise<void> {
    await this.queueJobRepo.update(
      { jobId },
      {
        status,
        product: product ?? undefined,
        errorMessage: errorMessage ?? undefined,
      },
    );
  }
}
