import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CCreatePrescriptionDto, CreatePrescriptionDto, updatePrescriptionDto } from './Dtos';
import { isIn, isInstance } from 'class-validator';

@Injectable()
export class PrescriptionService {

    constructor(private prisma:PrismaService){}

    async ccreatePrescription(dto: CCreatePrescriptionDto) {
        if ((!dto.adminId && !dto.pharmacistId)||(dto.adminId && dto.pharmacistId)) {throw new BadRequestException('Either adminId or pharmacistId must be provided',)}

        return await this.prisma.$transaction(async (tx) => {
            const customer = await tx.customer.findUnique({
            where: { id: dto.customerId },
            });
            if (!customer) throw new BadRequestException('No such customer');

            if (dto.adminId) {
            const admin = await tx.admin.findUnique({
                where: { id: dto.adminId },
            });
            if (!admin) throw new BadRequestException('No such admin');
            }

            if (dto.pharmacistId) {
            const pharmacist = await tx.pharmacist.findUnique({
                where: { id: dto.pharmacistId },
            });
            if (!pharmacist)
                throw new BadRequestException('No such pharmacist');
            }

            const medicineIds = dto.presmedicines.map((m) => m.medicineId);

            const medicines = await tx.medicine.findMany({
            where: { id: { in: medicineIds },isActive:true },
            select: { id: true, price: true,stock:true,expiryDate:true },
            });

            if (medicines.length !== medicineIds.length) {
            throw new BadRequestException('Invalid medicine IDs,Either a medicine given does not exsist or is deactivated ');
            }

            const medicineMap = new Map(
            medicines.map((m) => [m.id, m.price]),
            );

            const prescription = await tx.prescription.create({
            data: {
                customerId: dto.customerId,
                adminId: dto.adminId,
                pharmacistId: dto.pharmacistId,
                notes: dto.notes,
            },
            });

            await tx.prescriptionMedicine.createMany({
            data: dto.presmedicines.map((m) => ({
                prescriptionId: prescription.id,
                medicineId: m.medicineId,
                quantity: m.quantity,
            })),
            });

            const totalAmount = dto.presmedicines.reduce((sum, m) => {
            const price = medicineMap.get(m.medicineId)!;
            return sum + price * m.quantity;
            }, 0);


            for (const m of dto.presmedicines) {
                const medicine = medicines.find(md => md.id === m.medicineId)!;

                if (medicine.stock < m.quantity) {
                    throw new BadRequestException(
                    `Insufficient stock for medicine ID ${m.medicineId}`
                    );
                }
                if(medicine.expiryDate< new Date()){
                    throw new BadRequestException("A medicine selected has been expired")
                }
            }

            await Promise.all(
                dto.presmedicines.map((m) =>
                    tx.medicine.update({
                    where: { id: m.medicineId },
                    data: {
                        stock: {
                        decrement: m.quantity,
                        },
                    },
                    })
                )
            );



            const sale = await tx.sale.create({
            data: {
                totalAmount,
                customerId: dto.customerId,
                pharmacistId: dto.pharmacistId,
                adminId:dto.adminId, 
                prescriptionId: prescription.id,
            },
            });

            await tx.salesMedicine.createMany({
            data: dto.presmedicines.map((m) => ({
                saleId: sale.id,
                medicineId: m.medicineId,
                quantity: m.quantity,
                priceAtSale: medicineMap.get(m.medicineId)!,
            })),
            });


            return {
            message: 'Prescription and Sale created successfully',
            prescriptionId: prescription.id,
            saleId: sale.id,
            };
        });
        }


    async createPrescription (dto:CreatePrescriptionDto){

        try {
            if (!dto.adminId && !dto.pharmacistId) {throw new BadRequestException('Either adminId or pharmacistId must be provided');}
            if (dto.adminId && dto.pharmacistId) {throw new BadRequestException('Either adminId or pharmacistId must be provided');}
            if(!await this.prisma.customer.findUnique({where:{id:dto.customerId}})){throw new BadRequestException("No such customer")};
            if(dto.adminId){
                if(!await this.prisma.admin.findUnique({where:{id:dto.adminId}})){throw new BadRequestException("No Such Admin")}
            }

            if(dto.pharmacistId){
                if(!await this.prisma.pharmacist.findUnique({where:{id:dto.pharmacistId}})){throw new BadRequestException("No Such Pharmacist")}
            }

            return await this.prisma.prescription.create({data:{
                customerId:dto.customerId,
                pharmacistId:dto.pharmacistId,
                adminId:dto.adminId,
                notes:dto.notes
            }})


        } catch (error) {
            if(error instanceof BadRequestException){throw error};
            console.log(error)
            throw new BadRequestException("Something wrong, see logs")
        }

    }

    async updatePrescription(id:number,dto:updatePrescriptionDto){
        try {
            if ((!dto.adminId && !dto.pharmacistId)||(dto.adminId && dto.pharmacistId)) {throw new BadRequestException('Either adminId or pharmacistId must be provided',)}

            if(dto.customerId){
                if(!await this.prisma.customer.findUnique({where:{id:dto.customerId}})){throw new BadRequestException("No such customer")}
            }
            if(dto.adminId){
                if(!await this.prisma.admin.findUnique({where:{id:dto.adminId}})){throw new BadRequestException("No such admin")}
            }
            if(dto.pharmacistId){
                if(!await this.prisma.pharmacist.findUnique({where:{id:dto.pharmacistId}})){throw new BadRequestException("No such pharmacist")}
            }

            
            await this.prisma.prescription.update({
                where:{id},
                data:{
                    customerId:dto.customerId,
                    adminId:dto.adminId,
                    pharmacistId:dto.pharmacistId,
                    notes:dto.notes
                }
            })
        } catch (error) {
            
        }
    }

    async deletePrescription(id:number){
        try {
            const salee=await this.prisma.sale.findUnique({where:{prescriptionId:id}});
            const saleid=salee?.id;
            await this.prisma.$transaction([
                this.prisma.sale.update({where:{id:saleid},data:{prescriptionId:null}}),
                this.prisma.prescription.delete({where:{id}}),
                
            ])
            
        } catch (error) {
            
        }
    }


}
