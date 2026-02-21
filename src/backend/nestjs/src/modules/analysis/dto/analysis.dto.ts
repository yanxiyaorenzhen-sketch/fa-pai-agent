import { IsString, IsOptional, IsNumber, IsBoolean, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateAnalysisDto {
  @IsString()
  propertyId: string;

  @IsString()
  propertyAddress: string;

  @IsString()
  @IsOptional()
  sourceUrl?: string;

  @IsString()
  @IsOptional()
  sourceType?: string;

  @IsString()
  @IsOptional()
  pdfContent?: string;
}

export class UpdateAnalysisDto {
  @IsString()
  @IsOptional()
  summary?: string;

  @IsString()
  @IsOptional()
  fullReport?: string;

  @IsBoolean()
  @IsOptional()
  isUnlocked?: boolean;
}

export class UnlockAnalysisDto {
  @IsNumber()
  @Type(() => Number)
  analysisId: string;
}

export class AiAnalysisQueryDto {
  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  page?: number;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  limit?: number;
}
