import { BadGatewayException, BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { createSaleMedicineDto } from './Dtos';

@Injectable()
export class SaleMedicineService {
    constructor(private prisma:PrismaService){}

    async createSaleMedicine(dto:createSaleMedicineDto){
        try {
            const medicine= await this.prisma.medicine.findUnique({where:{id:dto.medicineId}})
            if(!medicine){throw new BadRequestException("No such Medicine")}
            //if(!medicine.isActive){throw new BadRequestException("Medicine Deactived")}

            const sale=await this.prisma.sale.findUnique({
                where:{
                    id:dto.saleId
                },
                include:{
                    prescription:true
                }
            })
            if(!sale){throw new BadRequestException("No such Sale")}
            if(!sale.prescription?.id){throw new BadRequestException("No prescription Given")}
            const medicinePrescription= await this.prisma.prescriptionMedicine.findFirst({where:{prescriptionId:sale.prescription.id,medicineId:dto.medicineId}})

            if(!medicinePrescription){throw new BadRequestException("No medicine in prescription")}

            if(await this.prisma.salesMedicine.findFirst({where:{saleId:dto.saleId,medicineId:dto.medicineId}})&&sale.status==='COMPLETED'){
                throw new BadRequestException("The sale has already been made you can cancel and make a new sale if need be")
            }
            const price=medicine.price
            const availableQuantity=medicine.stock
            const requiredQuantity=medicinePrescription?.quantity
            const alreadypresentamount=sale.totalAmount
            const expiredar=medicine.expiryDate

            if(expiredar<new Date()){
                if(availableQuantity>requiredQuantity){
                    return await this.prisma.$transaction([
                        this.prisma.salesMedicine.create({data:{saleId:dto.saleId,medicineId:dto.medicineId,quantity:requiredQuantity,priceAtSale:price}}),
                        this.prisma.sale.update({where:{id:dto.saleId},data:{totalAmount:(alreadypresentamount+(price*requiredQuantity))}}),
                        this.prisma.medicine.update({where:{id:dto.medicineId},data:{stock:{decrement:requiredQuantity}}})
                    ])
                }
                else{throw new BadRequestException("The required amount is less than the amount in db")}
            }
            else{throw new BadRequestException("The required medicine has been expired")}
            


        } catch (error) {
            if(error instanceof BadRequestException){
                throw error
            }
            console.log(error)
            throw new BadRequestException("Something wrong when creating a SaleMedicine")
        }
    }
}
