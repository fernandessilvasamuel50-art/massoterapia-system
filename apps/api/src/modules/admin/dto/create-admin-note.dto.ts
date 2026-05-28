import { IsString, MaxLength, MinLength } from "class-validator";

export class CreateAdminNoteDto {
  @IsString()
  @MinLength(2)
  @MaxLength(1200)
  note: string;
}
