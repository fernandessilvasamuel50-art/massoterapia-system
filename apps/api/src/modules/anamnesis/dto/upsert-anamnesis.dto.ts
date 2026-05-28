import { MassageType } from "@prisma/client";
import {
  ArrayMinSize,
  Equals,
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min
} from "class-validator";

export class UpsertAnamnesisDto {
  @IsArray()
  @ArrayMinSize(1)
  @IsEnum(MassageType, { each: true })
  massageTypes: MassageType[];

  @IsBoolean()
  isPregnant: boolean;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(10)
  pregnancyMonths?: number | null;

  @IsBoolean()
  familyCancer: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  familyCancerWho?: string | null;

  @IsBoolean()
  hasImplants: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  implantsDetails?: string | null;

  @IsBoolean()
  hadSurgery: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(700)
  surgeryDetails?: string | null;

  @IsBoolean()
  hasHypertensionOrHypotension: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  bloodPressure?: string | null;

  @IsBoolean()
  heavyMenstruation: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  heavyMenstruationDetails?: string | null;

  @IsBoolean()
  hasMyoma: boolean;

  @IsBoolean()
  usesIUD: boolean;

  @IsBoolean()
  hasOvarianCyst: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  ovarianCystDetails?: string | null;

  @IsBoolean()
  hasHernia: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  herniaDetails?: string | null;

  @IsBoolean()
  hasPacemaker: boolean;

  @IsBoolean()
  hasRecentFracture: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  recentFractureDetails?: string | null;

  @IsBoolean()
  hasCutsOrInjuries: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  cutsOrInjuriesDetails?: string | null;

  @IsBoolean()
  hasBoneOrMuscleDegeneration: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  degenerationDetails?: string | null;

  @IsBoolean()
  usesMedication: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(700)
  medicationDetails?: string | null;

  @IsBoolean()
  isUnderTreatment: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(700)
  treatmentDetails?: string | null;

  @IsBoolean()
  smokes: boolean;

  @IsBoolean()
  drinksAlcohol: boolean;

  @IsBoolean()
  drinksWaterDaily: boolean;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(30)
  waterCupsAverage?: number | null;

  @IsBoolean()
  exercises: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(250)
  exerciseFrequency?: string | null;

  @IsBoolean()
  works: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  workDescription?: string | null;

  @IsBoolean()
  studies: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  studyDescription?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(1200)
  additionalInfo?: string | null;

  @IsString()
  @MaxLength(180)
  clientSignature: string;

  @Equals(true, { message: "O aceite do termo de responsabilidade é obrigatório." })
  acceptedTerms: boolean;
}
