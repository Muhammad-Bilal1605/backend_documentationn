import { Body, Controller, Delete, Param, ParseIntPipe, Post, Put, UseGuards } from '@nestjs/common';
import { JWT_Guard } from 'src/auth/guard/auth.guard';
import { AuthorizationGuard } from 'src/authorization/authorization.guard';
import { Roles } from 'src/authorization/decorater/roles.decorater';
import { createStafftProfileDto, updateStaffProfileDto } from './Dtos';
import { StaffService } from './staff.service';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiParam, ApiBody, ApiResponse } from '@nestjs/swagger';

@ApiTags('staff')
@ApiBearerAuth()
@Controller('staff')
export class StaffController {
    constructor(private staffService:StaffService){}

    @Post('createProfile/:id')
    @UseGuards(JWT_Guard,AuthorizationGuard)
    @Roles('admin','staff')
    @ApiOperation({
        summary: 'Create staff profile',
        description: 'Creates a profile (firstName, lastName, phoneNumber) for an existing staff user. Fails if the staff member does not exist or already has a profile. Accessible by admin or the staff member themselves.',
    })
    @ApiParam({ name: 'id', type: Number, description: 'ID of the staff user' })
    @ApiBody({ type: createStafftProfileDto })
    @ApiResponse({ status: 201, description: 'Profile created and linked to staff member. Returns { pharmacist: staff, profile }.' })
    @ApiResponse({ status: 400, description: 'Staff not found or profile already exists.' })
    @ApiResponse({ status: 401, description: 'Unauthorized.' })
    @ApiResponse({ status: 403, description: 'Forbidden.' })
    createStaffProfile (@Param('id',ParseIntPipe)id:number,@Body() dto:createStafftProfileDto){
        return this.staffService.createStaffProfile(id,dto)
    }


    @Put('updateProfile/:id')
    @UseGuards(JWT_Guard,AuthorizationGuard)
    @Roles('admin','staff')
    @ApiOperation({
        summary: 'Update staff profile',
        description: 'Updates the linked profile (firstName, lastName, phoneNumber) and optionally the designation of an existing staff member. Accessible by admin or the staff member themselves.',
    })
    @ApiParam({ name: 'id', type: Number, description: 'ID of the staff user' })
    @ApiBody({ type: updateStaffProfileDto })
    @ApiResponse({ status: 200, description: 'Staff member with updated profile returned.' })
    @ApiResponse({ status: 400, description: 'Staff not found.' })
    @ApiResponse({ status: 401, description: 'Unauthorized.' })
    @ApiResponse({ status: 403, description: 'Forbidden.' })
    updateStaffProfile (@Param('id',ParseIntPipe)id:number,@Body() dto:updateStaffProfileDto){
        return this.staffService.updateStaffProfile(id,dto)
    }

    @Delete(':id')
    @UseGuards(JWT_Guard,AuthorizationGuard)
    @Roles('admin','staff')
    @ApiOperation({
        summary: 'Delete a staff member',
        description: 'Deletes a staff user and their linked profile (if one exists). Accessible by admin or the staff member themselves.',
    })
    @ApiParam({ name: 'id', type: Number, description: 'ID of the staff user to delete' })
    @ApiResponse({ status: 200, description: 'Staff member and profile deleted successfully.' })
    @ApiResponse({ status: 400, description: 'Staff not found.' })
    @ApiResponse({ status: 401, description: 'Unauthorized.' })
    @ApiResponse({ status: 403, description: 'Forbidden.' })
    deleteStaff (@Param('id',ParseIntPipe)id:number){
        return this.staffService.deleteStaff(id)
    }
}
