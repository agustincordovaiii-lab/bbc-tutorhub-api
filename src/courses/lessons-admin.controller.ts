import {
  Body, ConflictException, Controller, Delete, HttpCode, NotFoundException,
  Param, ParseUUIDPipe, Patch, UseGuards,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { Lesson } from './lesson.entity';
import { UpdateLessonDto } from './lessons.controller';

@Controller('lessons')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class LessonsAdminController {
  constructor(@InjectRepository(Lesson) private readonly lessons: Repository<Lesson>) {}

  @Patch(':id')
  async update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateLessonDto) {
    const lesson = await this.lessons.findOne({ where: { id }, relations: { course: true } });
    if (!lesson) throw new NotFoundException('Lesson not found');
    if (
      dto.position !== undefined &&
      dto.position !== lesson.position &&
      (await this.lessons.existsBy({ course: { id: lesson.course.id }, position: dto.position }))
    ) {
      throw new ConflictException('Position is already used');
    }
    await this.lessons.update(id, dto);
    return this.lessons.findOneBy({ id });
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    const lesson = await this.lessons.findOneBy({ id });
    if (!lesson) throw new NotFoundException('Lesson not found');
    try {
      await this.lessons.delete(id);
    } catch {
      throw new ConflictException('Lesson has student progress and cannot be deleted');
    }
  }
}