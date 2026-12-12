import { IsInt, IsNotEmpty, IsOptional, IsString, IsUrl, Max, MaxLength, Min } from 'class-validator';

export class UpdateProfileDto {
  @IsOptional() @IsString() @IsNotEmpty() @MaxLength(100)
  name?: string;

  @IsOptional() @IsString() @MaxLength(10)
  program?: string;

  @IsOptional() @IsInt() @Min(1) @Max(10)
  yearLevel?: number;

  @IsOptional() @IsString()
  bio?: string;

  @IsOptional() @IsUrl({ protocols: ['https'], require_protocol: true }) @MaxLength(2048)
  avatarUrl?: string;
}