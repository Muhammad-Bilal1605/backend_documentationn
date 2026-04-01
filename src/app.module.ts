import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { ConfigModule } from '@nestjs/config'; 
import { AuthModule } from './auth/auth.module';
import { AdminModule } from './admin/admin.module';
import { CustomerModule } from './customer/customer.module';
import { PharmacistModule } from './pharmacist/pharmacist.module';
import { StaffModule } from './staff/staff.module';
import { SupplierModule } from './supplier/supplier.module';
import { MedicineModule } from './medicine/medicine.module';
import { PrescriptionModule } from './prescription/prescription.module';
import { PrescriptionMedicineModule } from './prescription-medicine/prescription-medicine.module';
import { SalesModule } from './sales/sales.module';
import { SaleMedicineModule } from './sale-medicine/sale-medicine.module';

 


@Module({
  imports: [PrismaModule,ConfigModule.forRoot(), AuthModule, AdminModule, CustomerModule, PharmacistModule, StaffModule, SupplierModule, MedicineModule, PrescriptionModule, PrescriptionMedicineModule, SalesModule, SaleMedicineModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
