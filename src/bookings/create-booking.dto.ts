import { IsISO8601, IsUrl, IsUUID } from 'class-validator';

export class CreateBookingDto {
  @IsUUID()
  tutorId: string;

  @IsUUID()
  courseId: string;

  @IsISO8601()
  startsAt: string;

  @IsUrl({ protocols: ['https'], require_protocol: true })
  meetingUrl: string;
}