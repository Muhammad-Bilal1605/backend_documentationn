import { Body,Put, Controller, ParseIntPipe, Post, UseGuards, Param } from '@nestjs/common';
import { PrescriptionMedicineService } from './prescription-medicine.service';
import { AuthorizationGuard } from 'src/authorization/authorization.guard';
import { JWT_Guard } from 'src/auth/guard/auth.guard';
import { prescriptionMedicationDto, UpdatePrescriptionMedicineDto } from './Dto';
import { Roles } from 'src/authorization/decorater/roles.decorater';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiParam, ApiBody, ApiResponse } from '@nestjs/swagger';

@ApiTags('prescription-medicine')
@ApiBearerAuth()
@Controller('prescription-medicine')
export class PrescriptionMedicineController {

    constructor(private pmService:PrescriptionMedicineService){}

    @Post()
    @UseGuards(JWT_Guard,AuthorizationGuard)
    @Roles('admin','pharmacist')
    @ApiOperation({
        summary: 'Add a medicine to a prescription',
        description: 'Links a medicine to an existing prescription with a specified quantity. Fails if the medicine or prescription does not exist, the medicine is deactivated, or that medicine is already on the same prescription (update instead). Accessible by admin and pharmacist.',
    })
    @ApiBody({ type: prescriptionMedicationDto })
    @ApiResponse({ status: 201, description: 'PrescriptionMedicine record created.' })
    @ApiResponse({ status: 400, description: 'Medicine not found/deactivated, prescription not found, or duplicate entry.' })
    @ApiResponse({ status: 401, description: 'Unauthorized.' })
    @ApiResponse({ status: 403, description: 'Forbidden.' })
    createpm(@Body() dto:prescriptionMedicationDto){
        return this.pmService.createpm(dto);
    }

    @Put(':id')
    @UseGuards(JWT_Guard, AuthorizationGuard)
    @Roles('admin', 'pharmacist')
    @ApiOperation({
        summary: 'Update a prescription-medicine entry',
        description: 'Updates the medicineId and/or quantity for an existing prescription-medicine record. Blocked if the prescription already has a completed sale for that medicine (a new prescription must be created in that case). Accessible by admin and pharmacist.',
    })
    @ApiParam({ name: 'id', type: Number, description: 'ID of the prescription-medicine record to update' })
    @ApiBody({ type: UpdatePrescriptionMedicineDto })
    @ApiResponse({ status: 200, description: 'Prescription-medicine record updated.' })
    @ApiResponse({ status: 400, description: 'Record not found, medicine not found, or sale already completed.' })
    @ApiResponse({ status: 401, description: 'Unauthorized.' })
    @ApiResponse({ status: 403, description: 'Forbidden.' })
    updatepm(@Param('id', ParseIntPipe) id: number,@Body() dto: UpdatePrescriptionMedicineDto,) {
        return this.pmService.updatepm(id, dto);
    }
}
