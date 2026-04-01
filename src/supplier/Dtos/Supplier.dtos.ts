import { ApiProperty } from "@nestjs/swagger"
import { IsInt, IsOptional, IsString, Max, Min } from "class-validator"

export class createSuppliertProfileDto{
    @ApiProperty({ example: 'Muhammad', required: false })
    @IsString()
    @IsOptional()
    firstname?:string
    
    @ApiProperty({ example: 'Ali', required: false })
    @IsString()
    @IsOptional()
    lastname?:string
    
    @ApiProperty({ example: 12345678901, required: false })
    @IsInt()
    @IsOptional()
    phoneNumber?:number
    
}

export class updateSupplierProfileDto{
    
    @ApiProperty({ example: 'Muhammad', required: false })
    @IsString()
    @IsOptional()
    firstname?:string
    
    @ApiProperty({ example: 'Ali', required: false })
    @IsString()
    @IsOptional()
    lastname?:string
    
    @ApiProperty({ example: 12345678901, required: false })
    @IsInt()
    @IsOptional()
    phoneNumber?:number

    @ApiProperty({ example: 'PharmaSupply Co.', required: false })
    @IsString()
    @IsOptional()
    companyName?:string

    @ApiProperty({ example: 12345678901, required: false })
    @IsInt()
    @IsOptional()
    @Min(11)
    @Max(11)
    companyContact?:number 
    
}