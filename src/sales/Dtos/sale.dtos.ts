import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {IsArray,IsInt,IsNotEmpty,IsOptional,IsPositive,IsString,ValidateNested,ArrayMinSize,IsEnum,IsNumber,IsIn,IsDateString,Min,} from 'class-validator';

class SaleMedicineDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  @IsPositive()
  medicineId!: number;

  @ApiProperty({ example: 2 })
  @IsInt()
  @IsPositive()
  quantity!: number;

  @ApiProperty({ example: 150 })
  @IsNumber()
  @IsPositive()
  price!: number;
}

export class PPrescriptionMedicineDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  @IsPositive()
  medicineId!: number;

  @ApiProperty({ example: 2 })
  @IsInt()
  @IsPositive()
  quantity!: number;
}

export class CCreateSale{
  @ApiProperty({ example: 1, required: false })
  @IsInt()
  @IsNotEmpty()
  pharmacistId?: number;

  @ApiProperty({ example: 1 })
  @IsInt()
  @IsOptional()
  prescriptionId!: number;

  @ApiProperty({ example: 1, required: false })
  @IsInt()
  @IsOptional()
  adminId?: number;

  @ApiProperty({ example: 'COMPLETED', enum: ['COMPLETED', 'CANCELLED'] })
  @IsNotEmpty()
  @IsString()
  @IsIn(['COMPLETED','CANCELLED'])
  status!: string;

  @ApiProperty({ type: [PPrescriptionMedicineDto] })
  @IsArray()
  @ArrayMinSize(1, { message: 'At least one medicine is required' })
  @ValidateNested({ each: true })
  @Type(() => PPrescriptionMedicineDto)
  presmedicines!: PPrescriptionMedicineDto[];
}

export class CreateSaleDto {
  @ApiProperty({ example: 1, required: false })
  @IsInt()
  @IsNotEmpty()
  pharmacistId?: number;

  @ApiProperty({ example: 1 })
  @IsInt()
  @IsOptional()
  prescriptionId!: number;

  @ApiProperty({ example: 1, required: false })
  @IsInt()
  @IsOptional()
  adminId?: number;

  @ApiProperty({ example: 'COMPLETED', enum: ['COMPLETED', 'CANCELLED'] })
  @IsNotEmpty()
  @IsString()
  @IsIn(['COMPLETED','CANCELLED'])
  status!: string;
}


export enum SaleStatus {
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export class GetSalesDto {
  @ApiProperty({ example: 1, required: false })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiProperty({ example: 10, required: false })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number = 10;

  @ApiProperty({ enum: SaleStatus, required: false })
  @IsOptional()
  @IsEnum(SaleStatus)
  status?: SaleStatus;

  @ApiProperty({ example: 1, required: false })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  pharmacistId?: number;

  @ApiProperty({ example: 1, required: false })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  customerId?: number;

  @ApiProperty({ example: '2026-01-01', required: false })
  @IsOptional()
  @IsDateString()
  fromDate?: string;

  @ApiProperty({ example: '2026-12-31', required: false })
  @IsOptional()
  @IsDateString()
  toDate?: string;

  @ApiProperty({ example: 'createdAt', enum: ['createdAt', 'totalAmount', 'status'], required: false })
  @IsOptional()
  @IsIn(['createdAt', 'totalAmount', 'status'])
  sortBy?: 'createdAt' | 'totalAmount' | 'status' = 'createdAt';

  @ApiProperty({ example: 'desc', enum: ['asc', 'desc'], required: false })
  @IsOptional()
  @IsIn(['asc', 'desc'])
  sort?: 'asc' | 'desc' = 'desc';
}
