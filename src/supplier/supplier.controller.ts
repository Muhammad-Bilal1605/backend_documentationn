import { Body, Controller, Delete, Param, ParseIntPipe, Post, Put, UseGuards } from '@nestjs/common';
import { SupplierService } from './supplier.service';
import { JWT_Guard } from 'src/auth/guard/auth.guard';
import { AuthorizationGuard } from 'src/authorization/authorization.guard';
import { Roles } from 'src/authorization/decorater/roles.decorater';
import { createpharmacistProfileDto, updatepharmacistProfileDto } from 'src/pharmacist/Dtos';
import { createSuppliertProfileDto, updateSupplierProfileDto } from './Dtos';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiParam, ApiBody, ApiResponse } from '@nestjs/swagger';

@ApiTags('supplier')
@ApiBearerAuth()
@Controller('supplier')
export class SupplierController {
    constructor(private supplierService:SupplierService){}

    @Post('createProfile/:id')
    @UseGuards(JWT_Guard,AuthorizationGuard)
    @Roles('admin','supplier')
    @ApiOperation({
        summary: 'Create supplier profile',
        description: 'Creates a profile (firstName, lastName, phoneNumber) for an existing supplier user. Fails if the supplier does not exist or already has a profile. Accessible by admin or the supplier themselves.',
    })
    @ApiParam({ name: 'id', type: Number, description: 'ID of the supplier user' })
    @ApiBody({ type: createSuppliertProfileDto })
    @ApiResponse({ status: 201, description: 'Profile created and linked to supplier. Returns { pharmacist: supplier, profile }.' })
    @ApiResponse({ status: 400, description: 'Supplier not found or profile already exists.' })
    @ApiResponse({ status: 401, description: 'Unauthorized.' })
    @ApiResponse({ status: 403, description: 'Forbidden.' })
    createPharmacistProfile (@Param('id',ParseIntPipe)id:number,@Body() dto:createSuppliertProfileDto){
        return this.supplierService.createSupplierProfile(id,dto)
    }


    @Put('updateProfile/:id')
    @UseGuards(JWT_Guard,AuthorizationGuard)
    @Roles('admin','supplier')
    @ApiOperation({
        summary: 'Update supplier profile',
        description: 'Updates the linked profile (firstName, lastName, phoneNumber) and optionally companyName and companyContact of an existing supplier. Accessible by admin or the supplier themselves.',
    })
    @ApiParam({ name: 'id', type: Number, description: 'ID of the supplier user' })
    @ApiBody({ type: updateSupplierProfileDto })
    @ApiResponse({ status: 200, description: 'Supplier with updated profile returned.' })
    @ApiResponse({ status: 400, description: 'Supplier not found.' })
    @ApiResponse({ status: 401, description: 'Unauthorized.' })
    @ApiResponse({ status: 403, description: 'Forbidden.' })
    updatePharmacistProfile (@Param('id',ParseIntPipe)id:number,@Body() dto:updateSupplierProfileDto){
        return this.supplierService.updateSupplierProfile(id,dto)
    }

    @Delete(':id')
    @UseGuards(JWT_Guard,AuthorizationGuard)
    @Roles('admin','supplier')
    @ApiOperation({
        summary: 'Delete a supplier',
        description: 'Deletes a supplier user and their linked profile (if one exists). Accessible by admin or the supplier themselves.',
    })
    @ApiParam({ name: 'id', type: Number, description: 'ID of the supplier user to delete' })
    @ApiResponse({ status: 200, description: 'Supplier and profile deleted successfully.' })
    @ApiResponse({ status: 400, description: 'Supplier not found.' })
    @ApiResponse({ status: 401, description: 'Unauthorized.' })
    @ApiResponse({ status: 403, description: 'Forbidden.' })
    deletePharmacist (@Param('id',ParseIntPipe)id:number){
        return this.supplierService.deleteSupplier(id)
    }
}
