import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { JWT_Guard } from 'src/auth/guard/auth.guard';
import { AuthorizationGuard } from 'src/authorization/authorization.guard';
import { createSaleMedicineDto } from './Dtos';
import { Roles } from 'src/authorization/decorater/roles.decorater';
import { SaleMedicineService } from './sale-medicine.service';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiBody, ApiResponse } from '@nestjs/swagger';

@ApiTags('sale-medicine')
@ApiBearerAuth()
@Controller('sale-medicine')
export class SaleMedicineController {
    constructor(private saleMedicineService:SaleMedicineService){}

    @Post()
    @UseGuards(JWT_Guard,AuthorizationGuard)
    @Roles('pharmacist','admin')
    @ApiOperation({
        summary: 'Add a medicine line item to a sale',
        description: 'Links a medicine to an existing sale. The medicine must exist in the prescription attached to that sale. Verifies that the medicine has sufficient stock and is not expired, then creates the SaleMedicine record, updates the sale total amount, and decrements stock. Throws if the sale is already COMPLETED with that medicine, or if the medicine is expired. Accessible by pharmacist and admin.',
    })
    @ApiBody({ type: createSaleMedicineDto })
    @ApiResponse({ status: 201, description: 'SaleMedicine record created, sale total updated, stock decremented. Returns [ SaleMedicine, updatedSale, updatedMedicine ].' })
    @ApiResponse({ status: 400, description: 'Medicine/sale not found, not in prescription, already sold, expired, or insufficient stock.' })
    @ApiResponse({ status: 401, description: 'Unauthorized.' })
    @ApiResponse({ status: 403, description: 'Forbidden.' })
    createSaleMedicine(@Body() dto:createSaleMedicineDto){
        return this.saleMedicineService.createSaleMedicine(dto)
    }
}
