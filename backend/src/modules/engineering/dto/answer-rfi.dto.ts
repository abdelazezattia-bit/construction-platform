import { IsString } from 'class-validator';

export class AnswerRfiDto {
  @IsString()
  answer!: string;
}
