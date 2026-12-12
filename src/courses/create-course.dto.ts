import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreateCourseDto {
  @IsString() @IsNotEmpty() @MaxLength(120)
  slug: string;

  @IsString() @IsNotEmpty() @MaxLength(160)
  title: string;

  @IsString() @IsNotEmpty()
  description: string;

  @IsString() @IsNotEmpty() @MaxLength(40)
  level: string;

  @IsString() @IsNotEmpty() @MaxLength(60)
  duration: string;
}