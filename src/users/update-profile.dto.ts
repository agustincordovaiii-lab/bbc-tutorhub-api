import { IsIn, IsInt, IsOptional, IsString, IsUrl, Max, MaxLength, Min } from 'class-validator';

export class UpdateProfileDto {
  @IsOptional() @IsIn(['BSIT', 'BSIS', 'BSCS'])
  program?: string;

  @IsOptional() @IsInt() @Min(1) @Max(10)
  yearLevel?: number;

  @IsOptional() @IsString()
  bio?: string;

  @IsOptional() @IsUrl({ protocols: ['https'], require_protocol: true }) @MaxLength(2048)
  avatarUrl?: string;
}