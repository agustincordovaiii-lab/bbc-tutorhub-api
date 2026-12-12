import {
  BadRequestException, Controller, Get, NotFoundException, Param,
  ParseUUIDPipe, Patch, Req, UseGuards,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { AuthRequest } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { PaymentMethod } from '../payments/payment-method.entity';
import { PaymentStatus } from '../payments/payment-status.entity';
import { Payment } from '../payments/payment.entity';
import { Booking } from './booking.entity';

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

  @Patch('payments/:id/confirm')
  @Roles('admin')
  confirm(@Param('id', ParseUUIDPipe) id: string) {
    return this.change(id, 'pending', 'paid');
  }

  @Patch('payments/:id/refund')
  @Roles('admin')
  refund(@Param('id', ParseUUIDPipe) id: string) {
    return this.change(id, 'paid', 'refunded');
  }

  private async change(id: string, from: string, to: string) {
    const payment = await this.payments.findOne({
      where: { id },
      relations: { status: true },
    });
    if (!payment) throw new NotFoundException('Payment not found');
    if (payment.status.name !== from) {
      throw new BadRequestException(`Only ${from} payments can be changed to ${to}`);
    }
    const status = await this.statuses.findOneByOrFail({ name: to });
    await this.payments.update(id, {
      status,
      ...(to === 'paid' ? { paidAt: new Date() } : {}),
    });
    return { id, status: to };
  }
}