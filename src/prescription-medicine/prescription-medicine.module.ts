import { Module } from '@nestjs/common';
import { PrescriptionMedicineController } from './prescription-medicine.controller';
import { PrescriptionMedicineService } from './prescription-medicine.service';
import { AuthService } from 'src/auth/auth.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { AuthModule } from 'src/auth/auth.module';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  imports:[AuthModule,PrismaModule],
  controllers: [PrescriptionMedicineController],
  providers: [PrescriptionMedicineService]
})
export class PrescriptionMedicineModule {}
