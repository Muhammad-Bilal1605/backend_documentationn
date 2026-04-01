import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsInt, IsNotEmpty, IsOptional, IsPositive, IsString, MinLength, ValidateNested, ArrayMinSize, ValidateIf } from 'class-validator';



export class CreatePrescriptionDto{
    @ApiProperty({ example: 1 })
    @IsInt()
    @IsPositive()
    customerId!: number;

    @ApiProperty({ example: 1, required: false })
    @IsOptional()
    @IsInt()
    @IsPositive()
    pharmacistId?: number;

    @ApiProperty({ example: 1, required: false })
    @IsOptional()
    @IsInt()
    @IsPositive()
    adminId?: number;

    @ApiProperty({ example: 'Take after meals', required: false })
    @IsOptional()
    @IsString()
    notes?: string;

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

export class CCreatePrescriptionDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  @IsPositive()
  customerId!: number;

  @ApiProperty({ example: 1, required: false })
  @IsOptional()
  @IsInt()
  @IsPositive()
  pharmacistId?: number;

  @ApiProperty({ example: 1, required: false })
  @IsOptional()
  @IsInt()
  @IsPositive()
  adminId?: number;

  @ApiProperty({ example: 'Take after meals', required: false })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({ type: [PPrescriptionMedicineDto] })
  @IsArray()
  @ArrayMinSize(1, { message: 'At least one medicine is required' })
  @ValidateNested({ each: true })
  @Type(() => PPrescriptionMedicineDto)
  presmedicines!: PPrescriptionMedicineDto[];
}




export class updatePrescriptionDto {
  @ApiProperty({ example: 1, required: false })
  @IsInt()
  @IsOptional()
  customerId?: number;

  @ApiProperty({ example: 1, required: false })
  @IsOptional()
  @IsInt()
  @IsPositive()
  pharmacistId?: number;

  @ApiProperty({ example: 1, required: false })
  @IsOptional()
  @IsInt()
  @IsPositive()
  adminId?: number;

  @ApiProperty({ example: 'Take after meals', required: false })
  @IsOptional()
  @IsString()
  notes?: string;

  
}