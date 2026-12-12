import { Controller, Get, NotFoundException, Param, ParseUUIDPipe, UseGuards } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Feedback } from '../feedback/feedback.entity';
import { User } from './user.entity';

@Controller('tutors')
@UseGuards(JwtAuthGuard)
export class TutorsController {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(Feedback) private readonly feedback: Repository<Feedback>,
  ) {}

  @Get()
  findAll() {
    return this.users.find({
      where: { role: { name: 'tutor' } },
      select: { id: true, name: true },
    });
  }

  @Get(':id/feedback')
  async feedbackFor(@Param('id', ParseUUIDPipe) id: string) {
    const tutor = await this.users.findOneBy({ id, role: { name: 'tutor' } });
    if (!tutor) throw new NotFoundException('Tutor not found');

    const items = await this.feedback.find({
      where: { booking: { tutor: { id } } },
      order: { createdAt: 'DESC' },
    });
    const count = items.length;
    const average = count
      ? Math.round((items.reduce((sum, f) => sum + f.rating, 0) / count) * 10) / 10
      : null;

    return {
      tutorId: id,
      average,
      count,
      feedback: items.map((f) => ({
        id: f.id,
        rating: f.rating,
        comment: f.comment,
        createdAt: f.createdAt,
      })),
    };
  }
}