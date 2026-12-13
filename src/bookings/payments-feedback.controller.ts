import {
  BadRequestException, Body, ConflictException, Controller, Get, NotFoundException,
  Param, ParseUUIDPipe, Post, Req, UseGuards,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { AuthRequest } from '../auth/jwt-auth.guard';
import { Feedback } from '../feedback/feedback.entity';
import { PaymentMethod } from '../payments/payment-method.entity';
import { PaymentStatus } from '../payments/payment-status.entity';
import { Payment } from '../payments/payment.entity';
import { Booking } from './booking.entity';
import { CreateFeedbackDto } from './create-feedback.dto';
import { CreatePaymentDto } from './create-payment.dto';

@Controller('bookings/:id')
@UseGuards(JwtAuthGuard)
export class PaymentsFeedbackController {
  constructor(
    @InjectRepository(Booking) private readonly bookings: Repository<Booking>,
    @InjectRepository(Payment) private readonly payments: Repository<Payment>,
    @InjectRepository(PaymentMethod) private readonly methods: Repository<PaymentMethod>,
    @InjectRepository(PaymentStatus) private readonly statuses: Repository<PaymentStatus>,
    @InjectRepository(Feedback) private readonly feedback: Repository<Feedback>,
  ) {}

  @Post('payments')
  async pay(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CreatePaymentDto,
    @Req() req: AuthRequest,
  ) {
    const booking = await this.findOwn(id, req.user.sub);
    if (booking.status.name === 'cancelled') {
      throw new BadRequestException('Booking is cancelled');
    }
    const method = await this.methods.findOneBy({ name: dto.method });
    if (!method) throw new NotFoundException('Payment method not found');
    const status = await this.statuses.findOneByOrFail({ name: 'pending' });
    const payment = await this.payments.save({
      booking: { id },
      method,
      status,
      amount: dto.amount.toFixed(2),
    });
    return { id: payment.id, amount: payment.amount, status: status.name };
  }

  @Post('feedback')
  async review(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CreateFeedbackDto,
    @Req() req: AuthRequest,
  ) {
    const booking = await this.findOwn(id, req.user.sub);
    if (booking.status.name !== 'completed') {
      throw new BadRequestException('Only completed bookings can be reviewed');
    }
    if (await this.feedback.existsBy({ booking: { id } })) {
      throw new ConflictException('Feedback already given');
    }
    const saved = await this.feedback.save({
      booking: { id },
      rating: dto.rating,
      comment: dto.comment ?? null,
    });
    return { id: saved.id, rating: saved.rating };
  }

  @Get('feedback')
  async read(@Param('id', ParseUUIDPipe) id: string, @Req() req: AuthRequest) {
    const booking = await this.bookings.findOne({
      where: [
        { id, student: { id: req.user.sub } },
        { id, tutor: { id: req.user.sub } },
      ],
    });
    if (!booking) throw new NotFoundException('Booking not found');
    const item = await this.feedback.findOneBy({ booking: { id } });
    if (!item) throw new NotFoundException('No feedback yet');
    return item;
  }

  private async findOwn(id: string, studentId: string) {
    const booking = await this.bookings.findOne({
      where: { id, student: { id: studentId } },
      relations: { status: true },
    });
    if (!booking) throw new NotFoundException('Booking not found');
    return booking;
  }
}