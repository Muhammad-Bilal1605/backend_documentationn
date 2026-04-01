import { Module } from '@nestjs/common';
import { StaffController } from './staff.controller';
import { StaffService } from './staff.service';
import { PrismaModule } from 'src/prisma/prisma.module';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  imports:[AuthModule,PrismaModule],
  controllers: [StaffController],
  providers: [StaffService]
})
export class StaffModule {}
