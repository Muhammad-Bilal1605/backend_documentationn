import { Body, Controller, Param, ParseIntPipe, Post, Get,UseGuards, Query, Put } from '@nestjs/common';
import { JWT_Guard } from 'src/auth/guard/auth.guard';
import { AuthorizationGuard } from 'src/authorization/authorization.guard';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateSaleDto, GetSalesDto } from './Dtos/sale.dtos';
import { Roles } from 'src/authorization/decorater/roles.decorater';
import { SalesService } from './sales.service';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiParam, ApiBody, ApiResponse, ApiQuery } from '@nestjs/swagger';

@ApiTags('sales')
@ApiBearerAuth()
@Controller('sales')
export class SalesController {
    constructor(private saleService:SalesService){}

    @Post()
    @UseGuards(JWT_Guard,AuthorizationGuard)
    @Roles('admin','pharmacist')
    @ApiOperation({
        summary: 'Create a sale',
        description: 'Creates a sale record linked to an existing prescription. Exactly one of pharmacistId or adminId must be provided. If a previous CANCELLED sale exists for the same prescription, it is re-activated. Throws if a COMPLETED sale already exists. Medicine line items are added separately via POST /sale-medicine. Accessible by admin and pharmacist.',
    })
    @ApiBody({ type: CreateSaleDto })
    @ApiResponse({ status: 201, description: 'Sale record created (totalAmount starts at 0). Returns the sale object.' })
    @ApiResponse({ status: 400, description: 'Prescription/pharmacist/customer not found, or sale already completed.' })
    @ApiResponse({ status: 401, description: 'Unauthorized.' })
    @ApiResponse({ status: 403, description: 'Forbidden.' })
    createSale(@Body() dto:CreateSaleDto){
        return this.saleService.createSale(dto);
    }

    @Get()
    @UseGuards(JWT_Guard,AuthorizationGuard)
    @Roles('admin','pharmacist')
    @ApiOperation({
        summary: 'Get all sales (paginated)',
        description: 'Returns a paginated, filterable list of sales including their medicine line items. Supports filtering by status, date range, pharmacistId, and customerId. Accessible by admin and pharmacist.',
    })
    @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
    @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 10)' })
    @ApiQuery({ name: 'status', required: false, enum: ['COMPLETED', 'CANCELLED'], description: 'Filter by sale status (default: COMPLETED)' })
    @ApiQuery({ name: 'pharmacistId', required: false, type: Number, description: 'Filter by pharmacist ID' })
    @ApiQuery({ name: 'customerId', required: false, type: Number, description: 'Filter by customer ID' })
    @ApiQuery({ name: 'fromDate', required: false, description: 'Start of date range (ISO date string, default: 30 days ago)' })
    @ApiQuery({ name: 'toDate', required: false, description: 'End of date range (ISO date string, default: now)' })
    @ApiQuery({ name: 'sortBy', required: false, enum: ['createdAt', 'totalAmount', 'status'], description: 'Sort field (default: createdAt)' })
    @ApiQuery({ name: 'sort', required: false, enum: ['asc', 'desc'], description: 'Sort direction (default: desc)' })
    @ApiResponse({ status: 200, description: 'Paginated result: { data: Sale[], meta: { total, page, limit, totalPages } }.' })
    @ApiResponse({ status: 400, description: 'Page exceeds total pages.' })
    @ApiResponse({ status: 401, description: 'Unauthorized.' })
    @ApiResponse({ status: 403, description: 'Forbidden.' })
    getAllSale(@Query() dto:GetSalesDto){
        return this.saleService.getAllSale(dto);
    }

    @Put(':id')
    @UseGuards(JWT_Guard,AuthorizationGuard)
    @Roles('admin','pharmacist')
    @ApiOperation({
        summary: 'Cancel a sale',
        description: 'Sets the status of a sale to CANCELLED. The sale is kept in the database for analytics. Accessible by admin and pharmacist.',
    })
    @ApiParam({ name: 'id', type: Number, description: 'ID of the sale to cancel' })
    @ApiResponse({ status: 200, description: 'Updated sale record with status CANCELLED returned.' })
    @ApiResponse({ status: 400, description: 'Sale not found.' })
    @ApiResponse({ status: 401, description: 'Unauthorized.' })
    @ApiResponse({ status: 403, description: 'Forbidden.' })
    cancelSale(@Param('id',ParseIntPipe)id:number){
        return this.saleService.cancelSale(id);
    }


}
