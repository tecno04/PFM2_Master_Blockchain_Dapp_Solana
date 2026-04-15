import {
  IsString,
  IsNumber,
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateProductDto {
  @IsNumber()
  @Min(1)
  productId: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @IsNumber()
  @Min(0)
  price: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  description: string;

  @IsNumber()
  @Min(0)
  quantity: number;

  @IsNumber()
  @Min(0)
  sku: number;

  @IsNumber()
  @Min(0)
  purchaseDate: number;

  @IsBoolean()
  isIot: boolean;

  @IsString()
  @IsNotEmpty()
  wallet: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  adminWallet?: string;
}
