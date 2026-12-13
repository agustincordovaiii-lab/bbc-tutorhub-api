import {
  BadRequestException, Body, Controller, Get, NotFoundException, Param,
  ParseUUIDPipe, Patch, Req, UseGuards,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsIn } from 'class-validator';
import { Repository } from 'typeorm';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { AuthRequest } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { PaymentMethod } from '../payments/payment-method.entity';
import { PaymentStatus } from '../payments/payment-status.entity';
import { Payment } from '../payments/payment.entity';
import { Booking } from './booking.entity';

export class UpdatePaymentDto {
  @IsIn(['paid', 'refunded'])
  status: string;
}

@Controller()
@UseGuards(JwtAuthGuard, RolesGuard)
export class PaymentsController {
  constructor(
    @InjectRepository(Payment) private readonly payments: Repository<Payment>,
    @InjectRepository(PaymentMethod) private readonly methods: Repository<PaymentMethod>,
    @InjectRepository(PaymentStatus) private readonly statuses: Repository<PaymentStatus>,
    @InjectRepository(Booking) private readonly bookings: Repository<Booking>,
  ) {}

  @Get('payment-methods')
  listMethods() {
    return this.methods.find({ order: { id: 'ASC' } });
  }

  @Get('bookings/:id/payments')
  async listForBooking(@Param('id', ParseUUIDPipe) id: string, @Req() req: AuthRequest) {
    const booking = await this.bookings.findOne({
      where: [
        { id, student: { id: req.user.sub } },
        { id, tutor: { id: req.user.sub } },
      ],
    });
    if (!booking) throw new NotFoundException('Booking not found');

    const items = await this.payments.find({
      where: { booking: { id } },
      relations: { method: true, status: true },
      order: { createdAt: 'DESC' },
    });
    return items.map((p) => ({
      id: p.id,
      amount: p.amount,
      method: p.method.name,
      status: p.status.name,
      paidAt: p.paidAt,
      createdAt: p.createdAt,
    }));
  }

  @Patch('payments/:id')
  @Roles('admin')
  async update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdatePaymentDto) {
    const payment = await this.payments.findOne({
      where: { id },
      relations: { status: true },
    });
    if (!payment) throw new NotFoundException('Payment not found');

    const from = dto.status === 'paid' ? 'pending' : 'paid';
    if (payment.status.name !== from) {
      throw new BadRequestException(`Only ${from} payments can be changed to ${dto.status}`);
    }
    const status = await this.statuses.findOneByOrFail({ name: dto.status });
    await this.payments.update(id, {
      status,
      ...(dto.status === 'paid' ? { paidAt: new Date() } : {}),
    });
    return { id, status: dto.status };
  }
}