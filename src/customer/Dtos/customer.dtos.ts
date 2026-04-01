import { ApiProperty } from "@nestjs/swagger"
import { IsInt, IsOptional, IsString } from "class-validator"

export class createCustomerProfileDto{
    @ApiProperty({ example: "Muhammad" })
    @IsString()
    @IsOptional()
    firstname?:string
    
    @ApiProperty({ example: "Bilal" })
    @IsString()
    @IsOptional()
    lastname?:string
    
    @ApiProperty({ example: 12345678901 })
    @IsInt()
    @IsOptional()
    phoneNumber?:number
    
}

export class updateCustomerProfileDto{
    
    @IsString()
    @IsOptional()
    @ApiProperty({ example: "Muhammad" })
    firstname?:string
    
    @IsString()
    @IsOptional()
    @ApiProperty({ example: "Bilal" })
    lastname?:string
    
    @IsInt()
    @IsOptional()
    @ApiProperty({ example: 12345678901 })
    phoneNumber?:number

    
}