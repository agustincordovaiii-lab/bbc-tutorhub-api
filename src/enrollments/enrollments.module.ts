import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { Course } from '../courses/course.entity';
import { EnrollmentStatus } from './enrollment-status.entity';
import { Enrollment } from './enrollment.entity';
import { EnrollmentsController } from './enrollments.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Enrollment, Course, EnrollmentStatus]), AuthModule],
  controllers: [EnrollmentsController],
})
export class EnrollmentsModule {}