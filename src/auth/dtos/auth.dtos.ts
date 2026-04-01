import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsNotEmpty, IsString, IsIn, IsAlphanumeric, MinLength } from "class-validator";

export class authdto{
    @ApiProperty({ example: "hello1@gmail.com" })
    @IsEmail()
    @IsString()
    @IsNotEmpty()
    email!:string;

    @ApiProperty({ example: "hellooo1" })
    @IsAlphanumeric()
    @IsNotEmpty()
    @MinLength(6, { message: 'Password must be at least 6 characters long' })
    password!:string;

    @ApiProperty({ example: "admin" })
    @IsString()
    @IsNotEmpty()
    @IsIn(['admin','customer','supplier','pharmacist','staff'])
    role!:string;
    
}