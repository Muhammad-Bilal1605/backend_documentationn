import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/client';
import { createpharmacistProfileDto, updatepharmacistProfileDto } from 'src/pharmacist/Dtos';
import { PrismaService } from 'src/prisma/prisma.service';
import { createSuppliertProfileDto, updateSupplierProfileDto } from './Dtos';

@Injectable()
export class SupplierService {
    constructor(private prisma:PrismaService){}

    async createSupplierProfile(id:number,dto:createSuppliertProfileDto){
        try {
            const supplierr=await this.prisma.supplier.findUnique({where:{id}})
            if(!supplierr){throw new BadRequestException('no such supplier')}
            if(supplierr.profileId){throw new BadRequestException('the user already has a profile')}
            const profile=await this.prisma.profile.create({data:{firstName:dto.firstname,lastName:dto.lastname,phoneNumber:dto.phoneNumber}});
            const supplier= await this.prisma.supplier.update({where:{id},data:{profileId:profile.id}})


            return {pharmacist:supplier,profile}
        } catch (error) {
            
            if (error instanceof BadRequestException) {
                throw error;
            }
            console.log(error)
            throw new InternalServerErrorException('Unexpected error occurred while creating profile');
        }
    }

    async updateSupplierProfile(id:number, dto:updateSupplierProfileDto){
        try {
            const updatedSupplier = await this.prisma.supplier.update({
                where: { id },
                data: {
                    companyName:dto.companyName,
                    companyContact:dto.companyContact,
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
            return updatedSupplier

            
        } catch (error) {
            if(error instanceof PrismaClientKnownRequestError && error.code==='P2025'){
                throw new BadRequestException("supplier Not found ")
            }
            console.log(error)
            throw new BadRequestException("something went wrong while updating supplier, see logs")

            
        }
    }

    async deleteSupplier(id:number){
        try {
            const supplier=await this.prisma.supplier.delete({where:{id}})
            if(supplier.profileId){
                await this.prisma.profile.delete({where:{id:supplier.profileId}})

            }
            return "the supplier is deleted along with profile"
        } catch (error) {
            if(error instanceof PrismaClientKnownRequestError && error.code==='P2025'){
                throw new BadRequestException("supplier Not found ")
            }
            console.log(error)
            throw new BadRequestException("something went wrong while Deleting supplier, see logs")

            
        }
    }
}
