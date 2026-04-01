import { ApiProperty } from "@nestjs/swagger";
import { IsInt, IsNotEmpty, IsOptional, IsString, Min } from "class-validator";

export class prescriptionMedicationDto{
    @ApiProperty({ example: 1 })
    @IsInt()
    @IsNotEmpty()
    prescriptionId!:number;

    @ApiProperty({ example: 1 })
    @IsInt()
    @IsNotEmpty()
    medicineId!:number;

    @ApiProperty({ example: 2 })
    @IsInt()
    @IsNotEmpty()
    @Min(1)
    quantity!:number
}
export class UpdatePrescriptionMedicineDto {
  @ApiProperty({ example: 1, required: false })
  @IsInt()
  @IsOptional()
  medicineId?: number;

  @ApiProperty({ example: 3, required: false })
  @IsInt()
  @IsOptional()
  @Min(1)
  quantity?: number;
}