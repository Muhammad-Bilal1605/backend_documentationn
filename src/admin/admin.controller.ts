import { Body, Controller, Delete, Param, ParseIntPipe, Post, Put, UseGuards } from '@nestjs/common';
import { AdminService } from './admin.service';
import { JWT_Guard } from 'src/auth/guard/auth.guard';
import { AuthorizationGuard } from 'src/authorization/authorization.guard';
import { createAdminProfileDto } from './Dtos';
import { Roles } from 'src/authorization/decorater/roles.decorater';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiParam, ApiBody, ApiResponse } from '@nestjs/swagger';

@ApiTags('admin')
@ApiBearerAuth()
@Controller('admin')
export class AdminController {

    constructor(private adminService:AdminService){}

    @Post('createProfile/:id')
    @UseGuards(JWT_Guard,AuthorizationGuard)
    @Roles('admin')
    @ApiOperation({
        summary: 'Create admin profile',
        description: 'Creates a profile (firstName, lastName, phoneNumber) for an existing admin user. Fails if the admin does not exist or already has a profile. Requires admin role.',
    })
    @ApiParam({ name: 'id', type: Number, description: 'ID of the admin user' })
    @ApiBody({ type: createAdminProfileDto })
    @ApiResponse({ status: 201, description: 'Profile created and linked to admin. Returns { admin, profile }.' })
    @ApiResponse({ status: 400, description: 'Admin not found or profile already exists.' })
    @ApiResponse({ status: 401, description: 'Unauthorized – JWT token missing or invalid.' })
    @ApiResponse({ status: 403, description: 'Forbidden – insufficient role.' })
    createAdminProfile (@Param('id',ParseIntPipe)id:number,@Body() dto:createAdminProfileDto){
        return this.adminService.createAdminProfile(id,dto)
    }


    @Put('updateProfile/:id')
    @UseGuards(JWT_Guard,AuthorizationGuard)
    @Roles('admin')
    @ApiOperation({
        summary: 'Update admin profile',
        description: 'Updates the linked profile fields (firstName, lastName, phoneNumber) of an existing admin. Requires admin role.',
    })
    @ApiParam({ name: 'id', type: Number, description: 'ID of the admin user' })
    @ApiBody({ type: createAdminProfileDto })
    @ApiResponse({ status: 200, description: 'Admin with updated profile returned.' })
    @ApiResponse({ status: 400, description: 'Admin not found.' })
    @ApiResponse({ status: 401, description: 'Unauthorized.' })
    @ApiResponse({ status: 403, description: 'Forbidden.' })
    updateAdminProfile (@Param('id',ParseIntPipe)id:number,@Body() dto:createAdminProfileDto){
        return this.adminService.updateAdminProfile(id,dto)
    }

    @Delete(':id')
    @UseGuards(JWT_Guard,AuthorizationGuard)
    @Roles('admin')
    @ApiOperation({
        summary: 'Delete an admin',
        description: 'Deletes an admin user and their linked profile (if one exists). Requires admin role.',
    })
    @ApiParam({ name: 'id', type: Number, description: 'ID of the admin user to delete' })
    @ApiResponse({ status: 200, description: 'Admin and profile deleted successfully.' })
    @ApiResponse({ status: 400, description: 'Admin not found.' })
    @ApiResponse({ status: 401, description: 'Unauthorized.' })
    @ApiResponse({ status: 403, description: 'Forbidden.' })
    deleteAdmin (@Param('id',ParseIntPipe)id:number){
        return this.adminService.deleteAdmin(id)
    }
}
