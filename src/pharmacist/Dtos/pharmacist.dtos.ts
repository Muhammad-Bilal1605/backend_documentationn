import { ApiProperty } from "@nestjs/swagger"
import { IsInt, IsOptional, IsString } from "class-validator"

export class createpharmacistProfileDto{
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

export class updatepharmacistProfileDto{
    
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

    @ApiProperty({ example: 'LIC-001', required: false })
    @IsString()
    @IsOptional()
    licenceNumber?:string
    
}