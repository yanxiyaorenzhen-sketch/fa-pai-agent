import { Controller, Get, Post, Body, Param, Query, UseGuards, Request, OnModuleInit } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { CreateOrderDto, CreatePackageDto, PaymentCallbackDto, PaymentQueryDto } from './dto/payment.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@Controller('payments')
@UseGuards(JwtAuthGuard)
export class PaymentsController implements OnModuleInit {
  constructor(private readonly paymentsService: PaymentsService) {}

  async onModuleInit() {
    // Initialize default packages
    await this.paymentsService.initDefaultPackages();
  }

  @Post('order')
  createOrder(@Request() req, @Body() createOrderDto: CreateOrderDto) {
    return this.paymentsService.createOrder(req.user.id, createOrderDto);
  }

  @Get('orders')
  findAllOrders(@Request() req, @Query() query: PaymentQueryDto) {
    return this.paymentsService.findAllOrders(req.user.id, query.page || 1, query.limit || 10);
  }

  @Get('order/:id')
  findOrder(@Request() req, @Param('id') id: string) {
    return this.paymentsService.findOrder(id, req.user.id);
  }

  @Get('packages')
  getAllPackages() {
    return this.paymentsService.getAllPackages();
  }

  @Post('package')
  createPackage(@Body() createPackageDto: CreatePackageDto) {
    return this.paymentsService.createPackage(createPackageDto);
  }

  @Post('callback')
  paymentCallback(@Body() callbackDto: PaymentCallbackDto) {
    return this.paymentsService.paymentCallback(callbackDto);
  }
}
