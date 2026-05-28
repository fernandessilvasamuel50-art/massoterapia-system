import { IsBoolean, IsDateString, IsOptional, IsString, Matches, MaxLength } from "class-validator";

export class CreateAppointmentDto {
  @IsDateString()
  scheduledDate: string;

  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, {
    message: "O horário deve estar no formato HH:mm."
  })
  scheduledTime: string;

  @IsOptional()
  @IsString()
  @MaxLength(700)
  notes?: string;

  @IsBoolean()
  anamnesisConfirmed: boolean;
}
