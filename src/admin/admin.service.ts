import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { createAdminProfileDto } from './Dtos';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/client';

@Injectable()
export class AdminService {

    constructor(private prisma:PrismaService){}

    async createAdminProfile(id:number,dto:createAdminProfileDto){
        try {
            const adminn=await this.prisma.admin.findUnique({where:{id}})
            if(!adminn){throw new BadRequestException('no such admin')}
            if(adminn.profileId){throw new BadRequestException('the user already has a profile')}
            const profile=await this.prisma.profile.create({data:{firstName:dto.firstname,lastName:dto.lastname,phoneNumber:dto.phoneNumber}});
            const admin= await this.prisma.admin.update({where:{id},data:{profileId:profile.id}})


            return {admin,profile}
        } catch (error) {
            
            if (error instanceof BadRequestException) {
                throw error;
            }
            console.log(error)
            throw new InternalServerErrorException('Unexpected error occurred while creating profile');
        }
    }

    async updateAdminProfile(id:number, dto:createAdminProfileDto){
        try {
            const updatedAdmin = await this.prisma.admin.update({
                where: { id },
                data: {
                    profile: {
                    update: {
                        firstName: dto.firstname,
                        lastName: dto.lastname,
                        phoneNumber: dto.phoneNumber,
                    },
                    },
                },
                include: { profile: true },
            });
            return updatedAdmin

            
        } catch (error) {
            if(error instanceof PrismaClientKnownRequestError && error.code==='P2025'){
                throw new BadRequestException("Admin Not found ")
            }
            console.log(error)
            throw new BadRequestException("something went wrong while updating admin, see logs")

            
        }
    }

    async deleteAdmin(id:number){
        try {
            const admin=await this.prisma.admin.delete({where:{id}})
            if(admin.profileId){
                await this.prisma.profile.delete({where:{id:admin.profileId}})

            }

            return "the admin is deleted along with profile"
        } catch (error) {
            if(error instanceof PrismaClientKnownRequestError && error.code==='P2025'){
                throw new BadRequestException("Admin Not found ")
            }
            console.log(error)
            throw new BadRequestException("something went wrong while deleting admin, see logs")

            
        }
    }
}
