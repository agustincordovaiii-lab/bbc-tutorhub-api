import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { Role } from './roles/role.entity';
import { User } from './users/user.entity';
import { UserProfile } from './users/user-profile.entity';
import { Course } from './courses/course.entity';
import { Lesson } from './courses/lesson.entity';
import { EnrollmentStatus } from './enrollments/enrollment-status.entity';
import { Enrollment } from './enrollments/enrollment.entity';
import { LessonProgress } from './enrollments/lesson-progress.entity';
import { BookingStatus } from './bookings/booking-status.entity';
import { Booking } from './bookings/booking.entity';
import { PaymentMethod } from './payments/payment-method.entity';
import { PaymentStatus } from './payments/payment-status.entity';
import { Payment } from './payments/payment.entity';
import { Feedback } from './feedback/feedback.entity';
import { SeedService } from './database/seed.service';
import { AuthModule } from './auth/auth.module';
import { CoursesModule } from './courses/courses.module';
import { EnrollmentsModule } from './enrollments/enrollments.module';
import { BookingsModule } from './bookings/bookings.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 60 }]),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
        useFactory: (config: ConfigService) => ({
        type: 'postgres',
        url: config.get<string>('DATABASE_URL'),
        ssl: config.get('DB_SSL') === 'true' ? { rejectUnauthorized: false } : false,
        autoLoadEntities: true,
        synchronize: config.get('DB_SYNC') === 'true',    
        }),
    }),
    TypeOrmModule.forFeature([
      Role, User, UserProfile, Course, Lesson,
      EnrollmentStatus, Enrollment, LessonProgress,
      BookingStatus, Booking,
      PaymentMethod, PaymentStatus, Payment,
      Feedback,
    ]),
    AuthModule,
    CoursesModule,
    EnrollmentsModule,
    BookingsModule,
    UsersModule,
  ],
  controllers: [AppController],
  providers: [AppService, SeedService, { provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}