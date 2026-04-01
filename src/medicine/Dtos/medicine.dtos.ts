import { ApiProperty } from "@nestjs/swagger"
import { Transform, Type } from "class-transformer"
import { IsBoolean, IsDateString, IsIn, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from "class-validator"

export class createMedicineDto{

    @ApiProperty({ example: "Disprin" })
    @IsString()
    @IsNotEmpty()
    name!:string

    @ApiProperty({ example: "Relieves Pain" })
    @IsString()
    @IsOptional()
    description?:string

    @ApiProperty({ example: 222 })
    @IsInt()
    @IsNotEmpty()
    @Min(1)
    price!:number

    @ApiProperty({ example: 22 })
    @IsNumber()
    @IsNotEmpty()
    @Min(1)
    stock!:number

    @ApiProperty({ example: "2026-08-19" })
    @IsDateString()
    @IsNotEmpty()
    expiryDate!:string

    @ApiProperty({ example: 1 })
    @IsInt()
    @IsNotEmpty()
    supplierId!:number

}


export class updateMedicineDto{
    @ApiProperty({ example: "Disprin" })
    @IsString()
    @IsOptional()
    name?:string

    @ApiProperty({ example: "Relieves Pain" })
    @IsString()
    @IsOptional()
    description?:string

    @ApiProperty({ example: 222 })
    @IsNumber()
    @IsOptional()
    @Min(1)
    price?:number

    @ApiProperty({ example: 22 })
    @IsInt()
    @IsOptional()
    @Min(1)
    stock?:number

    @ApiProperty({ example: "2026-08-19" })
    @IsDateString()
    @IsOptional()
    expiryDate?:string

    @ApiProperty({ example: 1 })
    @IsInt()
    @IsOptional()
    supplierId?:number

    @ApiProperty({ example: true })
    @IsBoolean()
    @IsOptional()
    @IsIn([true,false])
    isActive?:boolean;

}

export class paginationDto{
    
    @IsString()
    @IsOptional()
    search?:string;

    @Type(() => Number)
    @IsInt()
    @IsOptional()
    @Min(1)
    page?:number;

    @Type(() => Number)
    @IsInt()
    @IsOptional()
    @Min(1)
    limit?:number;

    @IsString()
    @IsOptional()
    @IsIn(['price', 'name', 'createdAt','stock'])
    sortBy?:string='createdAt'

    @IsString()
    @IsOptional()
    @IsIn(['asc','desc'])
    sort?:string='asc';


    @Type(() => Number)
    @IsInt()
    @IsOptional()
    @Min(10)
    timetillexpiry?:number;

    @Transform(({ value }) => {
        if (value === 'true') return true;
        if (value === 'false') return false;
        return undefined;
    })
    @IsBoolean()
    @IsOptional()
    @IsIn([true,false])
    isActive?:boolean;
}