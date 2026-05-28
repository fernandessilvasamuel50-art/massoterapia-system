import { IsString, MaxLength } from "class-validator";

export class UpdateInternalNotesDto {
  @IsString()
  @MaxLength(1200)
  internalNotes: string;
}
