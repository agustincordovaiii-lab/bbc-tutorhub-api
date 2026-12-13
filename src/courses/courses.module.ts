import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { Course } from './course.entity';
import { CoursesController } from './courses.controller';
import { Lesson } from './lesson.entity';
import { LessonsAdminController } from './lessons-admin.controller';
import { LessonsController } from './lessons.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Course, Lesson]), AuthModule],
  controllers: [CoursesController, LessonsController, LessonsAdminController],
})
export class CoursesModule {}