import { BadRequestException, Injectable, Param, ParseIntPipe } from '@nestjs/common';
import { CCreateSale, CreateSaleDto, GetSalesDto } from './Dtos/sale.dtos';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class SalesService {

    constructor(private prisma:PrismaService){}

   


    async createSale(dto:CreateSaleDto){
        try {
            if ((!dto.adminId && !dto.pharmacistId)||(dto.adminId && dto.pharmacistId)) {throw new BadRequestException('Either adminId or pharmacistId must be provided',)}

            if(!await this.prisma.pharmacist.findUnique({where:{id:dto.pharmacistId}})){throw new BadRequestException("No Such pharmacist")}
            const prescription=await this.prisma.prescription.findUnique({where:{id:dto.prescriptionId}})
            if(!prescription){throw new BadRequestException("No Such Prescription")}
            if(!await this.prisma.customer.findUnique({where:{id:prescription.customerId}})){throw new BadRequestException("No Such Customer")}

            const aaa=await this.prisma.sale.findFirst({where:{customerId:prescription.customerId,prescriptionId:dto.prescriptionId,status:"CANCELLED"}});

            if(aaa){
                await this.prisma.salesMedicine.deleteMany({where:{saleId:aaa.id}})
                return await this.prisma.sale.update({where:{prescriptionId:dto.prescriptionId},data:{customerId:prescription.customerId,pharmacistId:dto.pharmacistId,adminId:dto.adminId,prescriptionId:dto.prescriptionId,totalAmount:0,status:"COMPLETED"}})
            }
            if(await this.prisma.sale.findFirst({where:{customerId:prescription.customerId,prescriptionId:dto.prescriptionId,status:"COMPLETED"}})){
                throw new BadRequestException("Sale Already Present just add in SaleMedicine")
            }
            
            
            const prescriptionMedicine= await this.prisma.prescriptionMedicine.findMany({where:{prescriptionId:dto.prescriptionId}});

            



            return await this.prisma.sale.create({data:{customerId:prescription.customerId,pharmacistId:dto.pharmacistId,adminId:dto.adminId,prescriptionId:dto.prescriptionId,totalAmount:0}})

            //2,2,12,
        } catch (error) {
            if(error instanceof BadRequestException){throw error}
            console.log(error)
            throw new BadRequestException("Something wrong ")
        }
    }
 

    async getAllSale(dto:GetSalesDto){
        const {
        page = 1,
        limit = 10,
        status='COMPLETED',
        fromDate=new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        toDate=new Date(),
        sortBy = 'createdAt',
        sort = 'desc',
        } = dto;
        try {
            const skip=(page-1)*limit;
            
                const [sale,totalSalesPerPage,totalSales]= await this.prisma.$transaction([
                    this.prisma.sale.findMany({
                        where:{

                            status,
                            createdAt:{
                                gt:new Date(fromDate),
                                lt:new Date(toDate)
                            },
                            pharmacistId:dto.pharmacistId,
                            customerId:dto.customerId
                            
                        },
                        skip,
                        take:limit,
                        orderBy:{
                            [sortBy]:sort
                        },
                        include:{
                            medicines:{
                                include:{
                                    medicine:true
                                }
                            }
                        }
                    }),
                    this.prisma.sale.count({
                        where:{

                            status,
                            createdAt:{
                                gt:new Date(fromDate),
                                lt:new Date(toDate)
                            },
                            pharmacistId:dto.pharmacistId,
                            customerId:dto.customerId
                            
                        },
                        skip,
                    }),
                    this.prisma.sale.count({
                        where:{

                            status,
                            createdAt:{
                                gt:new Date(fromDate),
                                lt:new Date(toDate)
                            },
                            pharmacistId:dto.pharmacistId,
                            customerId:dto.customerId
                            
                        },
                    })
                ])
                const totalp=Math.ceil(totalSales / limit);
            
                if(page>totalSales){
                    throw new BadRequestException ("page no greater than total pages ")
                }
                return {
                    data: sale,
                    meta: {
                        total: totalSalesPerPage,
                        page,
                        limit,
                        totalPages: totalp,
                    },
                };
            
            


        } catch (error) {
            if(error instanceof BadRequestException){throw error}
            console.log(error)
            throw new BadRequestException("Something wrong getting products")
        }
    }

    async cancelSale(id:number){
        try {
            const sale= await this.prisma.sale.update({where:{id},data:{status:"CANCELLED"}})
            return sale
        } catch (error) {
            console.log(error)
            throw new BadRequestException("Something went wrong")
        }
    }
}
