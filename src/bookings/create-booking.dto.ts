import { IsISO8601, IsOptional, IsUrl, IsUUID } from 'class-validator';

export class CreateBookingDto {
  @IsUUID()
  tutorId: string;

  @IsUUID()
  courseId: string;

  @IsISO8601()
  startsAt: string;

  @IsOptional() @IsUrl()
  meetingUrl?: string;
}