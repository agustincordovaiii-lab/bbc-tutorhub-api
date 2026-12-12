import {
  BadRequestException, Body, Controller, Get, NotFoundException, Param,
  ParseUUIDPipe, Patch, Post, Req, UseGuards,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { AuthRequest } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { Course } from '../courses/course.entity';
import { User } from '../users/user.entity';
import { BookingStatus } from './booking-status.entity';
import { Booking } from './booking.entity';
import { CreateBookingDto } from './create-booking.dto';

@Controller('bookings')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BookingsController {
  constructor(
    @InjectRepository(Booking) private readonly bookings: Repository<Booking>,
    @InjectRepository(BookingStatus) private readonly statuses: Repository<BookingStatus>,
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(Course) private readonly courses: Repository<Course>,
  ) {}

  @Post()
  @Roles('student')
  async create(@Body() dto: CreateBookingDto, @Req() req: AuthRequest) {
    const tutor = await this.users.findOneBy({ id: dto.tutorId, role: { name: 'tutor' } });
    if (!tutor) throw new BadRequestException('Selected user is not a tutor');
    const course = await this.courses.findOneBy({ id: dto.courseId });
    if (!course) throw new NotFoundException('Course not found');
    const startsAt = new Date(dto.startsAt);
    if (startsAt <= new Date()) {
      throw new BadRequestException('startsAt must be in the future');
    }
    const status = await this.statuses.findOneByOrFail({ name: 'scheduled' });
    const booking = await this.bookings.save({
      student: { id: req.user.sub },
      tutor: { id: tutor.id },
      course: { id: course.id },
      status,
      startsAt,
      meetingUrl: dto.meetingUrl ?? null,
    });
    return { id: booking.id, status: status.name, startsAt };
  }

  @Get(['', 'me'])
  findMine(@Req() req: AuthRequest) {
    return this.bookings.find({
      where: [{ student: { id: req.user.sub } }, { tutor: { id: req.user.sub } }],
      relations: { course: true, status: true },
      order: { startsAt: 'ASC' },
    });
  }

  @Patch(':id/cancel')
  cancel(@Param('id', ParseUUIDPipe) id: string, @Req() req: AuthRequest) {
    return this.changeStatus(id, 'cancelled', [
      { id, student: { id: req.user.sub } },
      { id, tutor: { id: req.user.sub } },
    ]);
  }

  @Patch(':id/complete')
  @Roles('tutor')
  complete(@Param('id', ParseUUIDPipe) id: string, @Req() req: AuthRequest) {
    return this.changeStatus(id, 'completed', [{ id, tutor: { id: req.user.sub } }]);
  }

  private async changeStatus(id: string, name: string, where: object[]) {
    const booking = await this.bookings.findOne({ where, relations: { status: true } });
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.status.name !== 'scheduled') {
      throw new BadRequestException('Only scheduled bookings can be changed');
    }
    const status = await this.statuses.findOneByOrFail({ name });
    await this.bookings.update(id, { status });
    return { id, status: name };
  }
}