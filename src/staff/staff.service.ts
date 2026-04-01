import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { createStafftProfileDto, updateStaffProfileDto } from './Dtos';

@Injectable()
export class StaffService {
    constructor(private prisma:PrismaService){}

    async createStaffProfile(id:number,dto:createStafftProfileDto){
        try {
            const stafff=await this.prisma.staff.findUnique({where:{id}})
            if(!stafff){throw new BadRequestException('no such staff')}
            if(stafff.profileId){throw new BadRequestException('the user already has a profile')}
            const profile=await this.prisma.profile.create({data:{firstName:dto.firstname,lastName:dto.lastname,phoneNumber:dto.phoneNumber}});
            const staff= await this.prisma.staff.update({where:{id},data:{profileId:profile.id}})


            return {pharmacist:staff,profile}
        } catch (error) {
            
            if (error instanceof BadRequestException) {
                throw error;
            }
            console.log(error)
            throw new InternalServerErrorException('Unexpected error occurred while creating profile');
        }
    }

    async updateStaffProfile(id:number, dto:updateStaffProfileDto){
        try {
            const updatedStaff = await this.prisma.staff.update({
                where: { id },
                data: {
                    designation:dto.designation,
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
            return updatedStaff

            
        } catch (error) {
            if(error instanceof PrismaClientKnownRequestError && error.code==='P2025'){
                throw new BadRequestException("staff Not found ")
            }
            console.log(error)
            throw new BadRequestException("something went wrong while updating staff, see logs")

            
        }
    }

    async deleteStaff(id:number){
        try {
            const staff=await this.prisma.staff.delete({where:{id}})
            if(staff.profileId){
                await this.prisma.profile.delete({where:{id:staff.profileId}})

            }
            return "the staff is deleted along with profile"
        } catch (error) {
            if(error instanceof PrismaClientKnownRequestError && error.code==='P2025'){
                throw new BadRequestException("staff Not found ")
            }
            console.log(error)
            throw new BadRequestException("something went wrong while Deleting staff, see logs")

            
        }
    }
}
