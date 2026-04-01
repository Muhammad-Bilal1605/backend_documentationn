import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { createMedicineDto, paginationDto, updateMedicineDto } from './Dtos';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/client';

@Injectable()
export class MedicineService {
    

    constructor(private prisma:PrismaService){}

    async createMedicine(dto:createMedicineDto){
        try {
            const expiry = new Date(dto.expiryDate);
            const minExpiry = new Date();
            minExpiry.setDate(minExpiry.getDate() + 30);

            if (expiry < minExpiry) {throw new BadRequestException('Medicine must have at least 30 days before expiry',);}

            if(!await this.prisma.supplier.findUnique({where:{id:dto.supplierId}})){throw new BadRequestException('No such Supplier exsists',)}

            
            const medicine = await this.prisma.medicine.create({data:{name:dto.name,description:dto.description,price:dto.price,stock:dto.stock,expiryDate:expiry,supplierId:dto.supplierId}})

            return medicine
        } catch (error) {
            if(error instanceof PrismaClientKnownRequestError && error.code==='P2002'){
                throw new BadRequestException("unique constrained failed for medicine Name")
            }

            if(error instanceof BadRequestException){
                throw error
            }
            console.log(error)
            throw new BadRequestException("Something went wrong in creating Medicine");
        }
    }


    async updateMedicine(id:number,dto:updateMedicineDto){

        try {
            const beforeMedicine=await this.prisma.medicine.findUnique({where:{id}});
            if(!beforeMedicine){throw new BadRequestException('No such medication')}
            let expiryDate: Date | undefined;

            if(dto.expiryDate){
                const expiry = new Date(dto.expiryDate);
                const minExpiry = beforeMedicine.createdAt;
                minExpiry.setDate(minExpiry.getDate() + 30);
                if (expiry < minExpiry) {throw new BadRequestException('Medicine must have at least 30 days before expiry',);}
            }
            
            const updatedMedicine=await this.prisma.medicine.update({where:{id},data:{
                name:dto.name,
                description:dto.description,
                stock:dto.stock,
                price:dto.price,
                expiryDate,
                supplierId:dto.supplierId,
                isActive:dto.isActive
            }})
            return updatedMedicine
        } catch (error) {
            if(error instanceof PrismaClientKnownRequestError && error.code==='P2002'){
                throw new BadRequestException("unique constrained failed for medicine Name")
            }

            if(error instanceof BadRequestException){
                throw error
            }
            console.log(error)
            throw new BadRequestException("Something went wrong in creating Medicine");
        }

    }


    async deleteMedicine(id:number){
        try {
            const salesMedicine= await this.prisma.salesMedicine.findFirst({where:{medicineId:id}});
            const prescriptionMedicine= await this.prisma.prescriptionMedicine.findFirst({where:{medicineId:id}});

            if(salesMedicine || prescriptionMedicine){
                let dto:updateMedicineDto={};
                dto.isActive=false
                const medicine=await this.updateMedicine(id,dto)
                return "Medicine is not Deleted it is disabled as it is needed for analytics"
            }

            await this.prisma.medicine.delete({where:{id}})
            return "Medicine has been Deleted"
        } catch (error) {
            if(error instanceof PrismaClientKnownRequestError && error.code==='P2025'){
                throw new BadRequestException("No such Medicine")
            }

            if(error instanceof BadRequestException){
                throw error
            }
            console.log(error)
            throw new BadRequestException("Something went wrong in deleting Medicine");
        }
    }



    async getMedicineById(id:number){
        try {
            const medicine= await this.prisma.medicine.findUnique({where:{id}})
            if(!medicine){throw new BadRequestException("No such medicine")}
            if(!medicine.isActive){throw new BadRequestException("medication is not active")}
            if(medicine.expiryDate<new Date()){throw new BadRequestException("Medication has been expired")}

            return medicine
        } catch (error) {
            if(error instanceof BadRequestException){
                throw error
            }
            console.log(error)
            throw new BadRequestException("Something went wrong in getting Medicine");
        }
    }


    async getAllMedicine(dto:paginationDto){
        const {
        search,
        page = 1,
        limit = 10,
        sortBy = 'createdAt',
        sort = 'desc',
        timetillexpiry=3000,
        } = dto;
        try {
            const minExpiry = new Date();
            if(timetillexpiry){minExpiry.setDate(minExpiry.getDate() + timetillexpiry);}
            const skip = (page - 1) * limit;

            const [items, total,totalmedicines] = await this.prisma.$transaction([
            this.prisma.medicine.findMany({
                where: {
                        
                    OR: [
                        {
                            name: {
                                contains: search,
                                mode: 'insensitive',
                            },
                        },
                        {
                            description: {
                                contains: search ,
                                mode: 'insensitive',
                            },
                        },
                        ],
                        
                        
                    isActive:dto.isActive, 
                    expiryDate:{
                        lt:minExpiry
                    }    
                    
                },
                skip,
                take: limit,
                orderBy: {
                [sortBy]: sort,
                },
            }),
            this.prisma.medicine.count({ 
                where: {
                        
                    OR: [
                        {
                            name: {
                                contains: search,
                                mode: 'insensitive',
                            },
                        },
                        {
                            description: {
                                contains: search ,
                                mode: 'insensitive',
                            },
                        },
                        ],
                        
                        
                    isActive:dto.isActive, 
                    expiryDate:{
                        lt:minExpiry
                    }    
                    
                },
                skip
            }),

            this.prisma.medicine.count({
                where: {
                        
                    OR: [
                        {
                            name: {
                                contains: search,
                                mode: 'insensitive',
                            },
                        },
                        {
                            description: {
                                contains: search ,
                                mode: 'insensitive',
                            },
                        },
                        ],
                        
                        
                    isActive:dto.isActive, 
                    expiryDate:{
                        lt:minExpiry
                    }    
                    
                },
            })
            ]);
            
            const totalp=Math.ceil(totalmedicines / limit);
            console.log(totalp+"before")
            if(page>totalp){
                throw new BadRequestException ("page no greater than total pages ")
            }
            console.log(totalp)
            return {
            data: items,
            meta: {
                total,
                page,
                limit,
                totalPages: totalp,
            },
            };
            
        } catch (error) {
            if(error instanceof BadRequestException){throw error}
            console.log(error)
            throw new BadRequestException("Someerror accord while fetching")
        }
    }


    async medicineClosetoRunningOut(){
        try {
            
            const medicines= await this.prisma.medicine.findMany({where:{stock:{lt:18}}})
            if(!medicines){throw new BadRequestException("No such medicine")}
            return medicines


        } catch (error) {
            
        }
    }

}
