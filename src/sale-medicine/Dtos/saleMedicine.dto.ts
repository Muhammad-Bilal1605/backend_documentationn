import { ApiProperty } from "@nestjs/swagger";
import { IsInt, IsNotEmpty } from "class-validator";

export class createSaleMedicineDto{
    @ApiProperty({ example: 1 })
    @IsInt()
    @IsNotEmpty()
    saleId!:number
    
    @ApiProperty({ example: 1 })
    @IsInt()
    @IsNotEmpty()
    medicineId!:number
    
    
}