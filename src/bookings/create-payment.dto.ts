import { IsNotEmpty, IsNumber, IsString, Min } from 'class-validator';

export class CreatePaymentDto {
  @IsString() @IsNotEmpty()
  method: string;

  @IsNumber({ maxDecimalPlaces: 2 }) @Min(1)
  amount: number;
}