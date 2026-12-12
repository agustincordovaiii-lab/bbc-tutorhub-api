import {
  Controller, NotFoundException, Param, ParseUUIDPipe, Put, Req, UseGuards,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { AuthRequest } from '../auth/jwt-auth.guard';
import { Lesson } from '../courses/lesson.entity';
import { Enrollment } from './enrollment.entity';
import { LessonProgress } from './lesson-progress.entity';

@Controller('enrollments/:enrollmentId/lessons/:lessonId')
@UseGuards(JwtAuthGuard)
export class ProgressController {
  constructor(
    @InjectRepository(Enrollment) private readonly enrollments: Repository<Enrollment>,
    @InjectRepository(Lesson) private readonly lessons: Repository<Lesson>,
    @InjectRepository(LessonProgress) private readonly progress: Repository<LessonProgress>,
  ) {}

  @Put('complete')
  async complete(
    @Param('enrollmentId', ParseUUIDPipe) enrollmentId: string,
    @Param('lessonId', ParseUUIDPipe) lessonId: string,
    @Req() req: AuthRequest,
  ) {
    const enrollment = await this.enrollments.findOne({
      where: { id: enrollmentId, student: { id: req.user.sub } },
      relations: { course: true },
    });
    if (!enrollment) throw new NotFoundException('Enrollment not found');

    const lesson = await this.lessons.findOneBy({
      id: lessonId,
      course: { id: enrollment.course.id },
    });
    if (!lesson) throw new NotFoundException('Lesson not found in this course');

    const existing = await this.progress.findOneBy({
      enrollment: { id: enrollmentId },
      lesson: { id: lessonId },
    });
    if (existing) return existing;

    return this.progress.save({
      enrollment: { id: enrollmentId },
      lesson: { id: lessonId },
      completed: true,
      completedAt: new Date(),
    });
  }
}