import { Body, Controller, Param, ParseIntPipe, Post, Put, UseGuards } from '@nestjs/common';
import { PrescriptionService } from './prescription.service';
import { JWT_Guard } from 'src/auth/guard/auth.guard';
import { AuthorizationGuard } from 'src/authorization/authorization.guard';
import { Roles } from 'src/authorization/decorater/roles.decorater';
import { createMedicineDto } from 'src/medicine/Dtos';
import { CCreatePrescriptionDto, CreatePrescriptionDto, updatePrescriptionDto } from './Dtos';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiParam, ApiBody, ApiResponse } from '@nestjs/swagger';

@ApiTags('prescription')
@ApiBearerAuth()
@Controller('prescription')
export class PrescriptionController {
    constructor(private presctiptionService:PrescriptionService){}

    @Post()
    @UseGuards(JWT_Guard,AuthorizationGuard)
    @Roles('pharmacist','admin')
    @ApiOperation({
        summary: 'Create a prescription (header only)',
        description: 'Creates a prescription record with customer, pharmacist/admin, and optional notes. Exactly one of pharmacistId or adminId must be provided. Medicines are added separately via POST /prescription-medicine. Accessible by pharmacist and admin.',
    })
    @ApiBody({ type: CreatePrescriptionDto })
    @ApiResponse({ status: 201, description: 'Prescription created. Returns the new prescription record.' })
    @ApiResponse({ status: 400, description: 'Customer/pharmacist/admin not found, or both/neither issuer IDs provided.' })
    @ApiResponse({ status: 401, description: 'Unauthorized.' })
    @ApiResponse({ status: 403, description: 'Forbidden.' })
    makePrescription(@Body() createPrescriptionDto:CreatePrescriptionDto){
        return this.presctiptionService.createPrescription(createPrescriptionDto)

    }

    @Post('alltogether')
    @UseGuards(JWT_Guard,AuthorizationGuard)
    @Roles('pharmacist','admin')
    @ApiOperation({
        summary: 'Create prescription + medicines + sale in one transaction',
        description: 'Creates a prescription, all prescription-medicine line items, decrements stock, and creates a sale record with the computed total amount — all in a single database transaction. Exactly one of pharmacistId or adminId must be provided. All medicine IDs must be active and in stock. Accessible by pharmacist and admin.',
    })
    @ApiBody({ type: CCreatePrescriptionDto })
    @ApiResponse({ status: 201, description: 'Returns { message, prescriptionId, saleId }.' })
    @ApiResponse({ status: 400, description: 'Invalid medicine IDs, insufficient stock, expired medicine, or both/neither issuer IDs provided.' })
    @ApiResponse({ status: 401, description: 'Unauthorized.' })
    @ApiResponse({ status: 403, description: 'Forbidden.' })
    mmakePrescription(@Body() createPrescriptionDto:CCreatePrescriptionDto){
        return this.presctiptionService.ccreatePrescription(createPrescriptionDto)

    }

    @Put(':id')
    @UseGuards(JWT_Guard,AuthorizationGuard)
    @Roles('pharmacist','admin')
    @ApiOperation({
        summary: 'Update a prescription',
        description: 'Updates the customer, issuer (pharmacist or admin), and notes of an existing prescription. Exactly one of pharmacistId or adminId must be supplied. Accessible by pharmacist and admin.',
    })
    @ApiParam({ name: 'id', type: Number, description: 'ID of the prescription to update' })
    @ApiBody({ type: updatePrescriptionDto })
    @ApiResponse({ status: 200, description: 'Prescription updated successfully.' })
    @ApiResponse({ status: 400, description: 'Customer/pharmacist/admin not found, or both/neither issuer IDs provided.' })
    @ApiResponse({ status: 401, description: 'Unauthorized.' })
    @ApiResponse({ status: 403, description: 'Forbidden.' })
    updatePrescription(@Param('id',ParseIntPipe) id:number,@Body() dto:updatePrescriptionDto){
        return this.presctiptionService.updatePrescription(id,dto)

    }

    @Put(":id")
    @UseGuards(JWT_Guard,AuthorizationGuard)
    @Roles('pharmacist','admin')
    @ApiOperation({
        summary: 'Delete a prescription',
        description: 'Deletes a prescription and nullifies its reference in any linked sale record (to preserve sale history). Accessible by pharmacist and admin.',
    })
    @ApiParam({ name: 'id', type: Number, description: 'ID of the prescription to delete' })
    @ApiResponse({ status: 200, description: 'Prescription deleted successfully.' })
    @ApiResponse({ status: 400, description: 'Prescription not found.' })
    @ApiResponse({ status: 401, description: 'Unauthorized.' })
    @ApiResponse({ status: 403, description: 'Forbidden.' })
    deletePrescription (@Param('id',ParseIntPipe)id:number){
        return this.presctiptionService.deletePrescription(id);
    }

}
