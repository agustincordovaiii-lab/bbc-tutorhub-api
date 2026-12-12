import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { Course } from '../courses/course.entity';
import { User } from '../users/user.entity';
import { BookingStatus } from './booking-status.entity';
import { Booking } from './booking.entity';
import { BookingsController } from './bookings.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Booking, BookingStatus, User, Course]), AuthModule],
  controllers: [BookingsController],
})
export class BookingsModule {}