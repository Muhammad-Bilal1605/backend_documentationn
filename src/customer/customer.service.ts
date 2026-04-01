import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { createCustomerProfileDto, updateCustomerProfileDto } from './Dtos';

@Injectable()
export class CustomerService {
    constructor(private prisma:PrismaService){}
    
        async createCustomerProfile(id:number,dto:createCustomerProfileDto){
            try {
                const customerr=await this.prisma.customer.findUnique({where:{id}})
                if(!customerr){throw new BadRequestException('no such customer')}
                if(customerr.profileId){throw new BadRequestException('the user already has a profile')}
                const profile=await this.prisma.profile.create({data:{firstName:dto.firstname,lastName:dto.lastname,phoneNumber:dto.phoneNumber}});
                const customer= await this.prisma.customer.update({where:{id},data:{profileId:profile.id}})
    
    
                return {admin: customer,profile}
            } catch (error) {
                
                if (error instanceof BadRequestException) {
                    throw error;
                }
                console.log(error)
                throw new InternalServerErrorException('Unexpected error occurred while creating profile');
            }
        }
    
        async updateCustomerProfile(id:number, dto:updateCustomerProfileDto){
            try {
                const updatedCustomer = await this.prisma.customer.update({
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
                return updatedCustomer
    
                
            } catch (error) {
                if(error instanceof PrismaClientKnownRequestError && error.code==='P2025'){
                    throw new BadRequestException("customer Not found ")
                }
                console.log(error)
                throw new BadRequestException("something went wrong while updating customer, see logs")
    
                
            }
        }
    
        async deleteCustomer(id:number){
            try {
                const customer=await this.prisma.customer.delete({where:{id}})
                if(customer.profileId){
                    await this.prisma.profile.delete({where:{id:customer.profileId}})
    
                }
    
                return "the customer is deleted along with profile"
            } catch (error) {
                if(error instanceof PrismaClientKnownRequestError && error.code==='P2025'){
                    throw new BadRequestException("customer Not found ")
                }
                console.log(error)
                throw new BadRequestException("something went wrong while deleting customer, see logs")
    
                
            }
        }
}
