import {
  Body, ConflictException, Controller, Get, NotFoundException,
  Param, ParseUUIDPipe, Post, UseGuards,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { Course } from './course.entity';
import { CreateCourseDto } from './create-course.dto';

@Controller('courses')
export class CoursesController {
  constructor(@InjectRepository(Course) private readonly courses: Repository<Course>) {}

  @Get()
  findAll() {
    return this.courses.find();
  }

  @Get(':id')
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    const course = await this.courses.findOneBy({ id });
    if (!course) throw new NotFoundException('Course not found');
    return course;
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async create(@Body() dto: CreateCourseDto) {
    if (await this.courses.existsBy({ slug: dto.slug })) {
      throw new ConflictException('Slug is already used');
    }
    return this.courses.save(dto);
  }
}