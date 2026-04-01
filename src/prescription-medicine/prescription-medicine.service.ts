import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { prescriptionMedicationDto, UpdatePrescriptionMedicineDto } from './Dto';

@Injectable()
export class PrescriptionMedicineService {

    constructor(private prisma:PrismaService){}

    async createpm(dto:prescriptionMedicationDto){
        try {
            const medicine=await this.prisma.medicine.findUnique({where:{id:dto.medicineId}})
            if(!medicine){throw new BadRequestException("No such Medicine")};
            if(!medicine.isActive){throw new BadRequestException("Medicine Deactivated")};
            if(! await this.prisma.prescription.findUnique({where:{id:dto.prescriptionId}})){throw new BadRequestException("No such Prescription")};
            const aaa=await this.prisma.prescriptionMedicine.findFirst({where:{prescriptionId:dto.prescriptionId,medicineId:dto.medicineId}});
            if(aaa){
                {throw new BadRequestException("A prescription for this medicine for the same customer already exsist, if you wish want you can update the quantity at PrescriptionMedicine at id="+aaa.id+"\n not possible if sale has been made \nin that case make a new prescription")};
            }

            return await this.prisma.prescriptionMedicine.create({data:{prescriptionId:dto.prescriptionId,medicineId:dto.medicineId,quantity:dto.quantity}})
            
        } catch (error) {
            if(error instanceof BadRequestException){throw error};
            console.log(error)
            throw new BadRequestException("Something wrong see logs")
        }
    }
    async updatepm(id:number,dto:UpdatePrescriptionMedicineDto){
        try {
            if(!await this.prisma.medicine.findUnique({where:{id:dto.medicineId}})){throw new BadRequestException("No such medicine")}

            await this.prisma.$transaction(async (tx) => {
                const prescriptionMed = await tx.prescriptionMedicine.findUnique({
                    where: { id }
                });
                if(!prescriptionMed){throw new BadRequestException("No such prescription Medicine")}
                if(!await this.prisma.medicine.findUnique({where:{id:dto.medicineId}})){throw new BadRequestException("No medicine in the db like the new one you are trying to add")}

                //const previousMedicine=await tx.medicine.findUnique({where:{id:prescriptionMed.medicineId}})

                //const previousPrice=previousMedicine?.price;
                //const previousQuantity=prescriptionMed.quantity;

                const sale=await this.prisma.sale.findUnique({where:{prescriptionId:prescriptionMed.prescriptionId,status:'COMPLETED'}})
                const saleMedicine=sale? this.prisma.salesMedicine.findFirst({where:{medicineId:dto.medicineId,saleId:sale?.id}}):null
                if(sale && saleMedicine){throw new BadRequestException("the sale for this medicine for this prescription has already been completed so to add you will need to make a new prescription")}


            /*
                const sale=await tx.sale.findUnique({where:{prescriptionId:prescriptionMed.prescriptionId}})
                if(sale&&previousPrice&&previousQuantity){
                    const newMedicine= await tx.medicine.findUnique({where:{id:dto.medicineId}})
                    const newPrice=newMedicine?.price
                    const stock=newMedicine?.stock;
                    if(dto.quantity&& newPrice && stock && dto.quantity<stock){
                        const newTotal= (sale.totalAmount-(previousPrice*previousQuantity))+(newPrice*dto.quantity)
                        const newSale= await tx.sale.update({where:{id:sale?.id},data:{totalAmount:newTotal}})
                        const newSaleMedicine=await tx.salesMedicine.update({where:{id:sale.id},data:{quantity:dto.quantity,medicineId:dto.medicineId}})
                    }
                }
            */    
                const prescriptionM = await tx.prescriptionMedicine.update({
                    where: { id: id },
                    data:{medicineId:dto.medicineId,quantity:dto.quantity}
                });


                return "all done";
            
            });
        } catch (error) {
            if(error instanceof BadRequestException){throw error}
            console.log(error)
            throw new BadRequestException("Something wrong")
        }

    }
}
