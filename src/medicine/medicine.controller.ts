import { Body, Controller, Get, Param, ParseIntPipe, Post, Put, UseGuards,Delete, Query } from '@nestjs/common';
import { MedicineService } from './medicine.service';
import { JWT_Guard } from 'src/auth/guard/auth.guard';
import { AuthorizationGuard } from 'src/authorization/authorization.guard';
import { Roles } from 'src/authorization/decorater/roles.decorater';
import { createMedicineDto, paginationDto, updateMedicineDto } from './Dtos';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiParam, ApiBody, ApiResponse, ApiQuery } from '@nestjs/swagger';

@ApiTags('medicine')
@ApiBearerAuth()
@Controller('medicine')
export class MedicineController {

    constructor(private medicineService:MedicineService){}

    @Post()
    @UseGuards(JWT_Guard,AuthorizationGuard)
    @Roles('admin','staff')
    @ApiOperation({
        summary: 'Create a medicine',
        description: 'Adds a new medicine to the inventory. The expiry date must be at least 30 days from today. The supplierId must reference an existing supplier. Medicine name must be unique. Accessible by admin and staff.',
    })
    @ApiBody({ type: createMedicineDto })
    @ApiResponse({ status: 201, description: 'Medicine created successfully. Returns the created medicine record.' })
    @ApiResponse({ status: 400, description: 'Validation error, expiry too soon, supplier not found, or duplicate name.' })
    @ApiResponse({ status: 401, description: 'Unauthorized.' })
    @ApiResponse({ status: 403, description: 'Forbidden.' })
    createMedicine(@Body() dto:createMedicineDto){
        return this,this.medicineService.createMedicine(dto);
    }

    @Put(':id')
    @UseGuards(JWT_Guard,AuthorizationGuard)
    @Roles('admin','staff')
    @ApiOperation({
        summary: 'Update a medicine',
        description: 'Updates medicine details (name, description, price, stock, expiryDate, supplierId, isActive). If a new expiry date is provided, it must be at least 30 days after the original creation date. Accessible by admin and staff.',
    })
    @ApiParam({ name: 'id', type: Number, description: 'ID of the medicine to update' })
    @ApiBody({ type: updateMedicineDto })
    @ApiResponse({ status: 200, description: 'Updated medicine record returned.' })
    @ApiResponse({ status: 400, description: 'Medicine not found, expiry too soon, or duplicate name.' })
    @ApiResponse({ status: 401, description: 'Unauthorized.' })
    @ApiResponse({ status: 403, description: 'Forbidden.' })
    updateMedicine(@Param('id',ParseIntPipe)id:number,@Body() dto:updateMedicineDto){
        return this,this.medicineService.updateMedicine(id,dto);
    }

    @Delete(':id')
    @UseGuards(JWT_Guard,AuthorizationGuard)
    @Roles('admin','staff')
    @ApiOperation({
        summary: 'Delete or deactivate a medicine',
        description: 'Deletes a medicine if it has no associated sales or prescription records. If it does have records (needed for analytics), the medicine is deactivated (isActive=false) instead of deleted. Accessible by admin and staff.',
    })
    @ApiParam({ name: 'id', type: Number, description: 'ID of the medicine to delete' })
    @ApiResponse({ status: 200, description: 'Medicine deleted or deactivated. Returns a descriptive message.' })
    @ApiResponse({ status: 400, description: 'Medicine not found.' })
    @ApiResponse({ status: 401, description: 'Unauthorized.' })
    @ApiResponse({ status: 403, description: 'Forbidden.' })
    deleteMedicine(@Param('id',ParseIntPipe)id:number){
        return this,this.medicineService.deleteMedicine(id);
    }

    @Get('closetorunningout')
    @UseGuards(JWT_Guard,AuthorizationGuard)
    @Roles('admin','staff')
    @ApiOperation({
        summary: 'Get medicines close to running out',
        description: 'Returns all medicines with a stock level below 18 units. Useful for reorder alerts. Accessible by admin and staff.',
    })
    @ApiResponse({ status: 200, description: 'Array of medicines with low stock.' })
    @ApiResponse({ status: 401, description: 'Unauthorized.' })
    @ApiResponse({ status: 403, description: 'Forbidden.' })
    medicineClosetoRunningOut (){
        return this.medicineService.medicineClosetoRunningOut();
    }

    @Get(':id')
    @UseGuards(JWT_Guard,AuthorizationGuard)
    @Roles('admin','staff','customer','pharmacist')
    @ApiOperation({
        summary: 'Get a medicine by ID',
        description: 'Returns a single medicine by its ID. Throws 400 if the medicine does not exist, is deactivated, or has expired. Accessible by admin, staff, customer, and pharmacist.',
    })
    @ApiParam({ name: 'id', type: Number, description: 'ID of the medicine' })
    @ApiResponse({ status: 200, description: 'Medicine record returned.' })
    @ApiResponse({ status: 400, description: 'Medicine not found, deactivated, or expired.' })
    @ApiResponse({ status: 401, description: 'Unauthorized.' })
    @ApiResponse({ status: 403, description: 'Forbidden.' })
    getMedicineById(@Param('id',ParseIntPipe)id:number){
        return this.medicineService.getMedicineById(id);
    }

    @Get()
    @UseGuards(JWT_Guard,AuthorizationGuard)
    @Roles('admin','staff','customer','pharmacist')
    @ApiOperation({
        summary: 'Get all medicines (paginated)',
        description: 'Returns a paginated, searchable, and sortable list of medicines. Supports filtering by isActive status and expiry window (timetillexpiry in days). Accessible by admin, staff, customer, and pharmacist.',
    })
    @ApiQuery({ name: 'search', required: false, description: 'Search by name or description' })
    @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
    @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 10)' })
    @ApiQuery({ name: 'sortBy', required: false, enum: ['price', 'name', 'createdAt', 'stock'], description: 'Field to sort by (default: createdAt)' })
    @ApiQuery({ name: 'sort', required: false, enum: ['asc', 'desc'], description: 'Sort direction (default: asc)' })
    @ApiQuery({ name: 'timetillexpiry', required: false, type: Number, description: 'Filter medicines expiring within this many days' })
    @ApiQuery({ name: 'isActive', required: false, type: Boolean, description: 'Filter by active status' })
    @ApiResponse({ status: 200, description: 'Paginated result: { data: Medicine[], meta: { total, page, limit, totalPages } }.' })
    @ApiResponse({ status: 400, description: 'Page number exceeds total pages.' })
    @ApiResponse({ status: 401, description: 'Unauthorized.' })
    @ApiResponse({ status: 403, description: 'Forbidden.' })
    getAllMedicine(@Query() dto:paginationDto){
        return this.medicineService.getAllMedicine(dto);
    }


}
