import {
  Controller,
  Get,
  Post,
  Body,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { BulkCreateProductsDto } from './dto/bulk-create-products.dto';
import {
  CreateProductResponse,
  BulkEnqueueResponse,
} from './interfaces/product-responses.interface';
import { OnChainProduct } from '../solana/solana.service';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  async getProducts(): Promise<OnChainProduct[]> {
    return await this.productsService.getProducts();
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createProduct(@Body() dto: CreateProductDto): Promise<CreateProductResponse> {
    return await this.productsService.createProduct(dto);
  }

  @Post('bulk')
  @HttpCode(HttpStatus.ACCEPTED)
  async bulkCreateProducts(@Body() dto: BulkCreateProductsDto): Promise<BulkEnqueueResponse> {
    return await this.productsService.bulkCreateProducts(dto);
  }
}
