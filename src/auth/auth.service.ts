import { BadRequestException, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from 'src/prisma/prisma.service';
import { authdto } from './dtos/auth.dtos';
import * as argon from 'argon2';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/client';

@Injectable()
export class AuthService {

    constructor(private prisma:PrismaService, private jwt:JwtService){}
    containsNumber(str: string): boolean {
        return /\d/.test(str);
    }



    async signUp(dto:authdto){
        const email=dto.email;
        if(!this.containsNumber(dto.password)){throw new BadRequestException("Password must have Numbers")}
        const hash=await argon.hash(dto.password)
        if(dto.role==='admin'){
            try {
                const user= await this.prisma.admin.create({data:{email,hash}})
                return this.signToken(user.id,email,dto.role)
            } catch (error) {
                throw error
            }
        }

        else if(dto.role==='customer'){
            try {
                const user= await this.prisma.customer.create({data:{email,hash}})
                return this.signToken(user.id,email,dto.role)
            } catch (error) {
                throw error
            }
        }
        else if(dto.role==='supplier'){
            try {
                const user= await this.prisma.supplier.create({data:{email,hash}})
                return this.signToken(user.id,email,dto.role)
            } catch (error) {
                throw error
            }
        }
        else if(dto.role==='pharmacist'){
            try {
                const user= await this.prisma.pharmacist.create({data:{email,hash}})
                return this.signToken(user.id,email,dto.role)
            } catch (error) {
                throw error
            }
        }
        else if(dto.role==='staff'){
            try {
                const user= await this.prisma.staff.create({data:{email,hash}})
                return this.signToken(user.id,email,dto.role)
            } catch (error) {
                throw error
            }
        }
    }

    async sigin(dto:authdto){
        const email=dto.email;
        const hash=await argon.hash(dto.password)

        if(dto.role==='admin'){
            try {
                const user= await this.prisma.admin.findUnique({where:{email}});
                if (!user) throw new Error('User not found');
                const matching=await argon.verify(user.hash,dto.password)
                if(!matching){throw "Password misatch"}
                return this.signToken(user.id,email,dto.role)
            } catch (error) {
                throw error
            }
        }

        else if(dto.role==='customer'){
            try {
                const user= await this.prisma.customer.findUnique({where:{email}});
                if (!user) throw new Error('User not found');
                const matching=await argon.verify(user.hash,dto.password)
                if(!matching){throw "Password misatch"}
                return this.signToken(user.id,email,dto.role)
            } catch (error) {
                throw error
            }
        }

        else if(dto.role==='supplier'){
            try {
                const user= await this.prisma.supplier.findUnique({where:{email}});
                if (!user) throw new Error('User not found');
                const matching=await argon.verify(user.hash,dto.password)
                if(!matching){throw "Password misatch"}
                return this.signToken(user.id,email,dto.role)
            } catch (error) {
                throw error
            }
        }
        else if(dto.role==='pharmacist'){
            try {
                const user= await this.prisma.pharmacist.findUnique({where:{email}});
                if (!user) throw new Error('User not found');
                const matching=await argon.verify(user.hash,dto.password)
                if(!matching){throw "Password misatch"}
                return this.signToken(user.id,email,dto.role)
            } catch (error) {
                throw error
            }
        }
        else if(dto.role==='staff'){
            try {
                const user= await this.prisma.staff.findUnique({where:{email}});
                if (!user) throw new Error('User not found');
                const matching=await argon.verify(user.hash,dto.password)
                if(!matching){throw "Password misatch"}
                return this.signToken(user.id,email,dto.role)
            } catch (error) {
                throw error
            }
        }

        
    }





    async signToken(userId: number, email: string,role:string):Promise<{access_token:string}>{
        const payload={sub:userId,email,role};
        const secret=process.env.JWT_SECRET as string;

        const token= await this.jwt.signAsync(payload,{
            expiresIn:'30m',
            secret:secret,
            
        });

        return{
            access_token:token,
        };
    }

}
