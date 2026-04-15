import { Type } from 'class-transformer';
import { IsArray, IsString, IsNotEmpty, ValidateNested, ArrayMinSize, ArrayMaxSize } from 'class-validator';
import { CreateProductDto } from './create-product.dto';

export class BulkCreateProductsDto {
  @IsString()
  @IsNotEmpty()
  adminWallet: string;

  @IsArray()
  @ArrayMinSize(2)
  @ArrayMaxSize(500)
  @ValidateNested({ each: true })
  @Type(() => CreateProductDto)
  products: CreateProductDto[];
}
