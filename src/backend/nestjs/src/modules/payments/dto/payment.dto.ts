import { IsString, IsOptional, IsNumber, IsEnum, ValidateNested, IsUUID } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateOrderDto {
  @IsUUID()
  @IsOptional()
  packageId?: string;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  amount?: number;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  points?: number;
}

export class CreatePackageDto {
  @IsString()
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsNumber()
  @Type(() => Number)
  price: number;

  @IsNumber()
  @Type(() => Number)
  points: number;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  freeReports?: number;

  @IsOptional()
  @IsEnum(['free', 'bronze', 'silver', 'gold', 'platinum'])
  memberLevel?: 'free' | 'bronze' | 'silver' | 'gold' | 'platinum';

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  vipDays?: number;
}

export class PaymentCallbackDto {
  @IsString()
  orderNo: string;

  @IsString()
  @IsOptional()
  transactionId?: string;

  @IsString()
  @IsOptional()
  paymentMethod?: string;

  @IsEnum(['pending', 'paid', 'cancelled', 'refunded'])
  status: 'pending' | 'paid' | 'cancelled' | 'refunded';
}

export class PaymentQueryDto {
  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  page?: number;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  limit?: number;
}
