import {
  Body, ConflictException, Controller, Delete, Get, HttpCode, NotFoundException,
  Param, ParseUUIDPipe, Patch, Post, UseGuards,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, Min } from 'class-validator';
import { Repository } from 'typeorm';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { Course } from './course.entity';
import { Lesson } from './lesson.entity';

export class CreateLessonDto {
  @IsString() @IsNotEmpty() @MaxLength(160)
  title: string;

  @IsString() @IsNotEmpty()
  content: string;

  @IsInt() @Min(1)
  position: number;
}

export class UpdateLessonDto {
  @IsOptional() @IsString() @IsNotEmpty() @MaxLength(160)
  title?: string;

  @IsOptional() @IsString() @IsNotEmpty()
  content?: string;

  @IsOptional() @IsInt() @Min(1)
  position?: number;
}

@Controller('courses/:courseId/lessons')
export class LessonsController {
  constructor(
    @InjectRepository(Lesson) private readonly lessons: Repository<Lesson>,
    @InjectRepository(Course) private readonly courses: Repository<Course>,
  ) {}

  @Get()
  findAll(@Param('courseId', ParseUUIDPipe) courseId: string) {
    return this.lessons.find({
      where: { course: { id: courseId } },
      order: { position: 'ASC' },
    });
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async create(
    @Param('courseId', ParseUUIDPipe) courseId: string,
    @Body() dto: CreateLessonDto,
  ) {
    const course = await this.courses.findOneBy({ id: courseId });
    if (!course) throw new NotFoundException('Course not found');
    if (await this.lessons.existsBy({ course: { id: courseId }, position: dto.position })) {
      throw new ConflictException('Position is already used');
    }
    return this.lessons.save({ ...dto, course });
  }

  @Patch(':lessonId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async update(
    @Param('courseId', ParseUUIDPipe) courseId: string,
    @Param('lessonId', ParseUUIDPipe) lessonId: string,
    @Body() dto: UpdateLessonDto,
  ) {
    const lesson = await this.lessons.findOneBy({ id: lessonId, course: { id: courseId } });
    if (!lesson) throw new NotFoundException('Lesson not found');
    if (
      dto.position !== undefined &&
      dto.position !== lesson.position &&
      (await this.lessons.existsBy({ course: { id: courseId }, position: dto.position }))
    ) {
      throw new ConflictException('Position is already used');
    }
    await this.lessons.update(lessonId, dto);
    return this.lessons.findOneBy({ id: lessonId });
  }

  @Delete(':lessonId')
  @HttpCode(204)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async remove(
    @Param('courseId', ParseUUIDPipe) courseId: string,
    @Param('lessonId', ParseUUIDPipe) lessonId: string,
  ) {
    const lesson = await this.lessons.findOneBy({ id: lessonId, course: { id: courseId } });
    if (!lesson) throw new NotFoundException('Lesson not found');
    try {
      await this.lessons.delete(lessonId);
    } catch {
      throw new ConflictException('Lesson has student progress and cannot be deleted');
    }
  }
}