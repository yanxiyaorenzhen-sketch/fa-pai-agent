import { IsString, IsOptional, IsNumber, IsBoolean, IsDateString } from 'class-validator';
import { Type } from 'class-transformer';

export class CreatePropertyDto {
  @IsString()
  title: string;

  @IsString()
  province: string;

  @IsString()
  city: string;

  @IsString()
  @IsOptional()
  district?: string;

  @IsString()
  @IsOptional()
  address?: string;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  area?: number;

  @IsString()
  @IsOptional()
  buildingType?: string;

  @IsString()
  @IsOptional()
  floor?: string;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  totalPrice?: number;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  unitPrice?: number;

  @IsString()
  @IsOptional()
  courtName?: string;

  @IsDateString()
  @IsOptional()
  auctionStartTime?: string;

  @IsDateString()
  @IsOptional()
  auctionEndTime?: string;

  @IsString()
  @IsOptional()
  status?: string;

  @IsString()
  @IsOptional()
  sourceUrl?: string;

  @IsString()
  @IsOptional()
  sourceType?: string;

  @IsString()
  @IsOptional()
  basicInfo?: string;

  @IsString()
  @IsOptional()
  houseInfo?: string;

  @IsString()
  @IsOptional()
  landInfo?: string;
}

export class UpdatePropertyDto {
  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  province?: string;

  @IsString()
  @IsOptional()
  city?: string;

  @IsString()
  @IsOptional()
  district?: string;

  @IsString()
  @IsOptional()
  address?: string;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  area?: number;

  @IsString()
  @IsOptional()
  buildingType?: string;

  @IsString()
  @IsOptional()
  floor?: string;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  totalPrice?: number;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  unitPrice?: number;

  @IsString()
  @IsOptional()
  courtName?: string;

  @IsDateString()
  @IsOptional()
  auctionStartTime?: string;

  @IsDateString()
  @IsOptional()
  auctionEndTime?: string;

  @IsString()
  @IsOptional()
  status?: string;

  @IsBoolean()
  @IsOptional()
  isFavorite?: boolean;
}

export class PropertyQueryDto {
  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  page?: number;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  limit?: number;

  @IsString()
  @IsOptional()
  province?: string;

  @IsString()
  @IsOptional()
  city?: string;

  @IsString()
  @IsOptional()
  district?: string;

  @IsString()
  @IsOptional()
  status?: string;

  @IsString()
  @IsOptional()
  isFavorite?: string;

  @IsString()
  @IsOptional()
  keyword?: string;
}
