import {
  Body, ConflictException, Controller, Delete, Get, HttpCode, NotFoundException,
  Param, ParseUUIDPipe, Patch, Post, Req, UseGuards,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsIn } from 'class-validator';
import { Repository } from 'typeorm';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { AuthRequest } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { Course } from '../courses/course.entity';
import { CreateEnrollmentDto } from './create-enrollment.dto';
import { EnrollmentStatus } from './enrollment-status.entity';
import { Enrollment } from './enrollment.entity';

export class UpdateEnrollmentDto {
  @IsIn(['active', 'completed', 'dropped'])
  status: string;
}

@Controller('enrollments')
@UseGuards(JwtAuthGuard, RolesGuard)
export class EnrollmentsController {
  constructor(
    @InjectRepository(Enrollment) private readonly enrollments: Repository<Enrollment>,
    @InjectRepository(Course) private readonly courses: Repository<Course>,
    @InjectRepository(EnrollmentStatus) private readonly statuses: Repository<EnrollmentStatus>,
  ) {}

  @Post()
  @Roles('student')
  async create(@Body() dto: CreateEnrollmentDto, @Req() req: AuthRequest) {
    const course = await this.courses.findOneBy({ id: dto.courseId });
    if (!course) throw new NotFoundException('Course not found');

    const student = { id: req.user.sub };
    if (await this.enrollments.existsBy({ student, course: { id: course.id } })) {
      throw new ConflictException('Already enrolled in this course');
    }
    const status = await this.statuses.findOneByOrFail({ name: 'active' });
    return this.enrollments.save({ student, course, status });
  }

  @Get(['', 'me'])
  findMine(@Req() req: AuthRequest) {
    return this.enrollments.find({
      where: { student: { id: req.user.sub } },
      relations: { course: true, status: true },
    });
  }

  @Patch(':id')
  @Roles('student')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateEnrollmentDto,
    @Req() req: AuthRequest,
  ) {
    await this.findOwn(id, req.user.sub);
    const status = await this.statuses.findOneByOrFail({ name: dto.status });
    await this.enrollments.update(id, { status });
    return { id, status: status.name };
  }

  @Delete(':id')
  @HttpCode(204)
  @Roles('student')
  async remove(@Param('id', ParseUUIDPipe) id: string, @Req() req: AuthRequest) {
    await this.findOwn(id, req.user.sub);
    await this.enrollments.delete(id);
  }

  private async findOwn(id: string, studentId: string) {
    const enrollment = await this.enrollments.findOneBy({ id, student: { id: studentId } });
    if (!enrollment) throw new NotFoundException('Enrollment not found');
    return enrollment;
  }
}