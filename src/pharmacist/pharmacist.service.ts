import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { createpharmacistProfileDto, updatepharmacistProfileDto } from './Dtos';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/client';

@Injectable()
export class PharmacistService {
    constructor(private prisma:PrismaService){}

    async createPharmacistProfile(id:number,dto:createpharmacistProfileDto){
        try {
            const pharmacisst=await this.prisma.pharmacist.findUnique({where:{id}})
            if(!pharmacisst){throw new BadRequestException('no such pharmacist')}
            if(pharmacisst.profileId){throw new BadRequestException('the user already has a profile')}
            const profile=await this.prisma.profile.create({data:{firstName:dto.firstname,lastName:dto.lastname,phoneNumber:dto.phoneNumber}});
            const pharmacist= await this.prisma.pharmacist.update({where:{id},data:{profileId:profile.id}})


            return {pharmacist:pharmacist,profile}
        } catch (error) {
            
            if (error instanceof BadRequestException) {
                throw error;
            }
            console.log(error)
            throw new InternalServerErrorException('Unexpected error occurred while creating profile');
        }
    }

    async updatePharmacistProfile(id:number, dto:updatepharmacistProfileDto){
        try {
            const updatedPharmacist = await this.prisma.pharmacist.update({
                where: { id },
                data: {
                    licenceNumber:dto.licenceNumber,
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
            return updatedPharmacist

            
        } catch (error) {
            if(error instanceof PrismaClientKnownRequestError && error.code==='P2025'){
                throw new BadRequestException("pharmacist Not found ")
            }
            console.log(error)
            throw new BadRequestException("something went wrong while updating pharmacist, see logs")

            
        }
    }

    async deletePharmacist(id:number){
        try {
            const pharmacist=await this.prisma.pharmacist.delete({where:{id}})
            if(pharmacist.profileId){
                await this.prisma.profile.delete({where:{id:pharmacist.profileId}})

            }
            return "the pharmacist is deleted along with profile"
        } catch (error) {
            if(error instanceof PrismaClientKnownRequestError && error.code==='P2025'){
                throw new BadRequestException("pharmacist Not found ")
            }
            console.log(error)
            throw new BadRequestException("something went wrong while Deleting pharmacist, see logs")

            
        }
    }
}
