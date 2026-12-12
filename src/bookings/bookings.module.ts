import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { Course } from '../courses/course.entity';
import { Feedback } from '../feedback/feedback.entity';
import { PaymentMethod } from '../payments/payment-method.entity';
import { PaymentStatus } from '../payments/payment-status.entity';
import { Payment } from '../payments/payment.entity';
import { User } from '../users/user.entity';
import { BookingStatus } from './booking-status.entity';
import { Booking } from './booking.entity';
import { BookingsController } from './bookings.controller';
import { PaymentsController } from './payments.controller';
import { PaymentsFeedbackController } from './payments-feedback.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Booking, BookingStatus, User, Course,
      Payment, PaymentMethod, PaymentStatus, Feedback,
    ]),
    AuthModule,
  ],
  controllers: [BookingsController, PaymentsFeedbackController, PaymentsController],
})
export class BookingsModule {}