import { IsNumber } from 'class-validator';

export class UpdateBoqProductivityDto {
  @IsNumber()
  executedQuantity!: number;
}
