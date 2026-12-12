import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { Course } from '../courses/course.entity';
import { Lesson } from '../courses/lesson.entity';
import { EnrollmentStatus } from './enrollment-status.entity';
import { Enrollment } from './enrollment.entity';
import { EnrollmentsController } from './enrollments.controller';
import { LessonProgress } from './lesson-progress.entity';
import { ProgressController } from './progress.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Enrollment, Course, EnrollmentStatus, Lesson, LessonProgress]),
    AuthModule,
  ],
  controllers: [EnrollmentsController, ProgressController],
})
export class EnrollmentsModule {}