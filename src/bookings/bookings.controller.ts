import {
  BadRequestException, Body, ConflictException, Controller, Delete, Get, HttpCode,
  NotFoundException, Param, ParseUUIDPipe, Patch, Post, Req, UseGuards,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, Repository } from 'typeorm';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { AuthRequest } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { Course } from '../courses/course.entity';
import { User } from '../users/user.entity';
import { BookingStatus } from './booking-status.entity';
import { Booking } from './booking.entity';
import { CreateBookingDto } from './create-booking.dto';
import { UpdateBookingDto } from './update-booking.dto';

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
    const clash = await this.bookings.existsBy({
      tutor: { id: tutor.id },
      status: { name: 'scheduled' },
      startsAt: Between(
        new Date(startsAt.getTime() - 60 * 60 * 1000 + 1),
        new Date(startsAt.getTime() + 60 * 60 * 1000 - 1),
      ),
    });
    if (clash) {
      throw new ConflictException('The tutor already has a session at that time');
    }
    const status = await this.statuses.findOneByOrFail({ name: 'scheduled' });
    const booking = await this.bookings.save({
      student: { id: req.user.sub },
      tutor: { id: tutor.id },
      course: { id: course.id },
      status,
      startsAt,
      meetingUrl: dto.meetingUrl,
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

  @Get(':id')
  async findOne(@Param('id', ParseUUIDPipe) id: string, @Req() req: AuthRequest) {
    const booking = await this.bookings.findOne({
      where: [
        { id, student: { id: req.user.sub } },
        { id, tutor: { id: req.user.sub } },
      ],
      relations: { course: true, status: true, student: true, tutor: true },
    });
    if (!booking) throw new NotFoundException('Booking not found');
    return {
      id: booking.id,
      status: booking.status.name,
      startsAt: booking.startsAt,
      meetingUrl: booking.meetingUrl,
      course: { id: booking.course.id, title: booking.course.title },
      student: { id: booking.student.id, name: booking.student.name },
      tutor: { id: booking.tutor.id, name: booking.tutor.name },
    };
  }

  @Patch(':id')
  @Roles('student')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateBookingDto,
    @Req() req: AuthRequest,
  ) {
    const booking = await this.findOwnScheduled(id, req.user.sub);
    const changes: { startsAt?: Date; meetingUrl?: string } = {};
    if (dto.startsAt) {
      const startsAt = new Date(dto.startsAt);
      if (startsAt <= new Date()) {
        throw new BadRequestException('startsAt must be in the future');
      }
      changes.startsAt = startsAt;
    }
    if (dto.meetingUrl) changes.meetingUrl = dto.meetingUrl;
    if (Object.keys(changes).length > 0) await this.bookings.update(booking.id, changes);
    return { id: booking.id, ...changes };
  }

  @Patch(':id/cancel')
  cancel(@Param('id', ParseUUIDPipe) id: string, @Req() req: AuthRequest) {
    return this.changeStatus(id, 'cancelled', [
      { id, student: { id: req.user.sub } },
    ]);
  }

  @Patch(':id/complete')
  @Roles('tutor')
  complete(@Param('id', ParseUUIDPipe) id: string, @Req() req: AuthRequest) {
    return this.changeStatus(id, 'completed', [{ id, tutor: { id: req.user.sub } }]);
  }

  @Delete(':id')
  @HttpCode(204)
  @Roles('student')
  async remove(@Param('id', ParseUUIDPipe) id: string, @Req() req: AuthRequest) {
    const booking = await this.bookings.findOne({
      where: { id, student: { id: req.user.sub } },
      relations: { status: true },
    });
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.status.name !== 'cancelled') {
      throw new BadRequestException('Only cancelled bookings can be deleted');
    }
    try {
      await this.bookings.delete(id);
    } catch {
      throw new ConflictException('Booking has payments and cannot be deleted');
    }
  }

  private async findOwnScheduled(id: string, studentId: string) {
    const booking = await this.bookings.findOne({
      where: { id, student: { id: studentId } },
      relations: { status: true },
    });
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.status.name !== 'scheduled') {
      throw new BadRequestException('Only scheduled bookings can be changed');
    }
    return booking;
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