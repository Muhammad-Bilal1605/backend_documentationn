import { PharmacistService } from './pharmacist.service';
import { Body, Controller, Delete, Param, ParseIntPipe, Post, Put, UseGuards } from '@nestjs/common';
import { JWT_Guard } from 'src/auth/guard/auth.guard';
import { AuthorizationGuard } from 'src/authorization/authorization.guard';
import { Roles } from 'src/authorization/decorater/roles.decorater';
import { createpharmacistProfileDto, updatepharmacistProfileDto } from './Dtos';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiParam, ApiBody, ApiResponse } from '@nestjs/swagger';

@ApiTags('pharmacist')
@ApiBearerAuth()
@Controller('pharmacist')
export class PharmacistController {
    constructor(private pharmacistService:PharmacistService){}

    @Post('createProfile/:id')
    @UseGuards(JWT_Guard,AuthorizationGuard)
    @Roles('admin','pharmacist')
    @ApiOperation({
        summary: 'Create pharmacist profile',
        description: 'Creates a profile (firstName, lastName, phoneNumber) for an existing pharmacist user. Fails if the pharmacist does not exist or already has a profile. Accessible by admin or the pharmacist themselves.',
    })
    @ApiParam({ name: 'id', type: Number, description: 'ID of the pharmacist user' })
    @ApiBody({ type: createpharmacistProfileDto })
    @ApiResponse({ status: 201, description: 'Profile created and linked to pharmacist. Returns { pharmacist, profile }.' })
    @ApiResponse({ status: 400, description: 'Pharmacist not found or profile already exists.' })
    @ApiResponse({ status: 401, description: 'Unauthorized.' })
    @ApiResponse({ status: 403, description: 'Forbidden.' })
    createPharmacistProfile (@Param('id',ParseIntPipe)id:number,@Body() dto:createpharmacistProfileDto){
        return this.pharmacistService.createPharmacistProfile(id,dto)
    }


    @Put('updateProfile/:id')
    @UseGuards(JWT_Guard,AuthorizationGuard)
    @Roles('admin','pharmacist')
    @ApiOperation({
        summary: 'Update pharmacist profile',
        description: 'Updates the linked profile (firstName, lastName, phoneNumber) and optionally the licenceNumber of an existing pharmacist. Accessible by admin or the pharmacist themselves.',
    })
    @ApiParam({ name: 'id', type: Number, description: 'ID of the pharmacist user' })
    @ApiBody({ type: updatepharmacistProfileDto })
    @ApiResponse({ status: 200, description: 'Pharmacist with updated profile returned.' })
    @ApiResponse({ status: 400, description: 'Pharmacist not found.' })
    @ApiResponse({ status: 401, description: 'Unauthorized.' })
    @ApiResponse({ status: 403, description: 'Forbidden.' })
    updatePharmacistProfile (@Param('id',ParseIntPipe)id:number,@Body() dto:updatepharmacistProfileDto){
        return this.pharmacistService.updatePharmacistProfile(id,dto)
    }

    @Delete(':id')
    @UseGuards(JWT_Guard,AuthorizationGuard)
    @Roles('admin','pharmacist')
    @ApiOperation({
        summary: 'Delete a pharmacist',
        description: 'Deletes a pharmacist user and their linked profile (if one exists). Accessible by admin or the pharmacist themselves.',
    })
    @ApiParam({ name: 'id', type: Number, description: 'ID of the pharmacist user to delete' })
    @ApiResponse({ status: 200, description: 'Pharmacist and profile deleted successfully.' })
    @ApiResponse({ status: 400, description: 'Pharmacist not found.' })
    @ApiResponse({ status: 401, description: 'Unauthorized.' })
    @ApiResponse({ status: 403, description: 'Forbidden.' })
    deletePharmacist (@Param('id',ParseIntPipe)id:number){
        return this.pharmacistService.deletePharmacist(id)
    }
}
