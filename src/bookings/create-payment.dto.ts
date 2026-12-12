import { IsIn, IsNumber, Min } from 'class-validator';

export class CreatePaymentDto {
  @IsIn(['cash', 'gcash', 'bank_transfer'])
  method: string;

  @IsNumber({ maxDecimalPlaces: 2 }) @Min(1)
  amount: number;
}