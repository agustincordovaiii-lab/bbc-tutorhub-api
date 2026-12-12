import { IsISO8601, IsOptional, IsUrl } from 'class-validator';

export class UpdateBookingDto {
  @IsOptional() @IsISO8601()
  startsAt?: string;

  @IsOptional() @IsUrl({ protocols: ['https'], require_protocol: true })
  meetingUrl?: string;
}