import { Body, Controller, Delete, Param, ParseIntPipe, Post, Put, UseGuards } from '@nestjs/common';
import { CustomerService } from './customer.service';
import { JWT_Guard } from 'src/auth/guard/auth.guard';
import { AuthorizationGuard } from 'src/authorization/authorization.guard';
import { Roles } from 'src/authorization/decorater/roles.decorater';
import { createCustomerProfileDto, updateCustomerProfileDto } from './Dtos';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiParam, ApiBody, ApiResponse } from '@nestjs/swagger';

@ApiTags('customer')
@ApiBearerAuth()
@Controller('customer')
export class CustomerController {
    constructor(private customerService:CustomerService){}

    @Post('createProfile/:id')
    @UseGuards(JWT_Guard,AuthorizationGuard)
    @Roles('admin','customer')
    @ApiOperation({
        summary: 'Create customer profile',
        description: 'Creates a profile (firstName, lastName, phoneNumber) for an existing customer user. Fails if the customer does not exist or already has a profile. Accessible by admin or the customer themselves.',
    })
    @ApiParam({ name: 'id', type: Number, description: 'ID of the customer user' })
    @ApiBody({ type: createCustomerProfileDto })
    @ApiResponse({ status: 201, description: 'Profile created and linked to customer. Returns { admin: customer, profile }.' })
    @ApiResponse({ status: 400, description: 'Customer not found or profile already exists.' })
    @ApiResponse({ status: 401, description: 'Unauthorized.' })
    @ApiResponse({ status: 403, description: 'Forbidden.' })
    createCustomerProfile (@Param('id',ParseIntPipe)id:number,@Body() dto:createCustomerProfileDto){
        return this.customerService.createCustomerProfile(id,dto)
    }


    @Put('updateProfile/:id')
    @UseGuards(JWT_Guard,AuthorizationGuard)
    @Roles('admin','customer')
    @ApiOperation({
        summary: 'Update customer profile',
        description: 'Updates the linked profile fields (firstName, lastName, phoneNumber) for an existing customer. Accessible by admin or the customer themselves.',
    })
    @ApiParam({ name: 'id', type: Number, description: 'ID of the customer user' })
    @ApiBody({ type: updateCustomerProfileDto })
    @ApiResponse({ status: 200, description: 'Customer with updated profile returned.' })
    @ApiResponse({ status: 400, description: 'Customer not found.' })
    @ApiResponse({ status: 401, description: 'Unauthorized.' })
    @ApiResponse({ status: 403, description: 'Forbidden.' })
    updateCustomerProfile (@Param('id',ParseIntPipe)id:number,@Body() dto:updateCustomerProfileDto){
        return this.customerService.updateCustomerProfile(id,dto)
    }

    @Delete(':id')
    @UseGuards(JWT_Guard,AuthorizationGuard)
    @Roles('admin','customer')
    @ApiOperation({
        summary: 'Delete a customer',
        description: 'Deletes a customer user and their linked profile (if one exists). Accessible by admin or the customer themselves.',
    })
    @ApiParam({ name: 'id', type: Number, description: 'ID of the customer user to delete' })
    @ApiResponse({ status: 200, description: 'Customer and profile deleted successfully.' })
    @ApiResponse({ status: 400, description: 'Customer not found.' })
    @ApiResponse({ status: 401, description: 'Unauthorized.' })
    @ApiResponse({ status: 403, description: 'Forbidden.' })
    deleteCustomer (@Param('id',ParseIntPipe)id:number){
        return this.customerService.deleteCustomer(id)
    }
}
