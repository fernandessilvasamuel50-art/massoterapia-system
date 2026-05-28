import { IsDateString, IsEmail, IsOptional, IsString, Matches, MaxLength, MinLength } from "class-validator";

export class RegisterDto {
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name: string;

  @IsEmail()
  @MaxLength(180)
  email: string;

  @IsString()
  @MinLength(8)
  @MaxLength(30)
  phone: string;

  @IsString()
  @MinLength(2)
  @MaxLength(160)
  addressStreet: string;

  @IsString()
  @MinLength(1)
  @MaxLength(30)
  addressNumber: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  addressComplement?: string;

  @IsString()
  @MinLength(2)
  @MaxLength(120)
  addressNeighborhood: string;

  @IsString()
  @MinLength(2)
  @MaxLength(120)
  addressCity: string;

  @IsString()
  @MinLength(2)
  @MaxLength(2)
  addressState: string;

  @IsString()
  @MinLength(8)
  @MaxLength(12)
  addressZipCode: string;

  @IsOptional()
  @IsString()
  @MaxLength(240)
  addressReference?: string;

  @IsString()
  @MinLength(8)
  @MaxLength(72)
  @Matches(/^(?=.*[A-Z])(?=.*\d).+$/, {
    message: "A senha deve conter ao menos uma letra maiúscula e um número."
  })
  password: string;

  @IsOptional()
  @IsDateString()
  birthDate?: string;
}
