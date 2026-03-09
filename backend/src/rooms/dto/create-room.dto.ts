import { IsString, MinLength, MaxLength, IsNotEmpty } from 'class-validator';

export class CreateRoomDto {
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  name: string;

  @IsString()
  @IsNotEmpty()
  language: string;
}
