import { IsString, IsIn } from 'class-validator';

export class ExecuteCodeDto {
  @IsString()
  code: string;

  @IsString()
  @IsIn(['javascript', 'typescript', 'python', 'java', 'cpp'])
  language: string;

  @IsString()
  roomId: string;
}
