import {
  Controller, Get, NotFoundException, Param, ParseUUIDPipe, Put, Req, UseGuards,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { AuthRequest } from '../auth/jwt-auth.guard';
import { Lesson } from '../courses/lesson.entity';
import { Enrollment } from './enrollment.entity';
import { LessonProgress } from './lesson-progress.entity';

@Controller('enrollments/:enrollmentId/progress')
@UseGuards(JwtAuthGuard)
export class ProgressController {
  constructor(
    @InjectRepository(Enrollment) private readonly enrollments: Repository<Enrollment>,
    @InjectRepository(Lesson) private readonly lessons: Repository<Lesson>,
    @InjectRepository(LessonProgress) private readonly progress: Repository<LessonProgress>,
  ) {}

  @Get()
  async list(
    @Param('enrollmentId', ParseUUIDPipe) enrollmentId: string,
    @Req() req: AuthRequest,
  ) {
    const enrollment = await this.enrollments.findOne({
      where: { id: enrollmentId, student: { id: req.user.sub } },
      relations: { course: true },
    });
    if (!enrollment) throw new NotFoundException('Enrollment not found');

    const total = await this.lessons.countBy({ course: { id: enrollment.course.id } });
    const done = await this.progress.find({
      where: { enrollment: { id: enrollmentId }, completed: true },
      relations: { lesson: true },
    });
    return {
      enrollmentId,
      completed: done.length,
      total,
      lessons: done.map((p) => ({
        lessonId: p.lesson.id,
        title: p.lesson.title,
        completedAt: p.completedAt,
      })),
    };
  }

  @Put(':lessonId')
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