import { Controller, Get, NotFoundException, Param, ParseUUIDPipe } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Feedback } from '../feedback/feedback.entity';
import { UserProfile } from './user-profile.entity';
import { User } from './user.entity';

@Controller('tutors')
export class TutorsController {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(UserProfile) private readonly profiles: Repository<UserProfile>,
    @InjectRepository(Feedback) private readonly feedback: Repository<Feedback>,
  ) {}

  @Get()
  async findAll() {
    const tutors = await this.users.find({
      where: { role: { name: 'tutor' } },
      select: { id: true, name: true },
    });
    return Promise.all(
      tutors.map(async (t) => {
        const profile = await this.profiles.findOneBy({ user: { id: t.id } });
        return {
          id: t.id,
          name: t.name,
          profile: {
            program: profile?.program ?? null,
            yearLevel: profile?.yearLevel ?? null,
            bio: profile?.bio ?? null,
            avatarUrl: profile?.avatarUrl ?? null,
          },
        };
      }),
    );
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