import { Module } from '@nestjs/common';
import { SaleMedicineController } from './sale-medicine.controller';
import { SaleMedicineService } from './sale-medicine.service';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  imports:[PrismaModule],
  controllers: [SaleMedicineController],
  providers: [SaleMedicineService]
})
export class SaleMedicineModule {}
