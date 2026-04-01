import { ApiProperty } from "@nestjs/swagger"
import { IsInt, IsOptional, IsString, Max, Min } from "class-validator"

export class createStafftProfileDto{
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

export class updateStaffProfileDto{
    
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

    @ApiProperty({ example: 'Cashier', required: false })
    @IsString()
    @IsOptional()
    designation?:string
    
    
}