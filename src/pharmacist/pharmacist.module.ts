import { Module } from '@nestjs/common';
import { PharmacistController } from './pharmacist.controller';
import { PharmacistService } from './pharmacist.service';
import { AuthModule } from 'src/auth/auth.module';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  imports:[AuthModule,PrismaModule],
  controllers: [PharmacistController],
  providers: [PharmacistService]
})
export class PharmacistModule {}
