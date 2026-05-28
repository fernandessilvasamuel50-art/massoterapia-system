CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TYPE "Role" AS ENUM ('CLIENT', 'ADMIN');
CREATE TYPE "AppointmentStatus" AS ENUM ('PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'NO_SHOW');
CREATE TYPE "RiskLevel" AS ENUM ('LOW', 'MEDIUM', 'HIGH');
CREATE TYPE "MassageType" AS ENUM ('ESTETICA', 'RELAXANTE', 'DESPORTIVA', 'IDOSOS');

CREATE TABLE "User" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "name" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "phone" TEXT NOT NULL,
  "passwordHash" TEXT NOT NULL,
  "role" "Role" NOT NULL DEFAULT 'CLIENT',
  "birthDate" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "deletedAt" TIMESTAMP(3),
  CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Anamnesis" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "userId" UUID NOT NULL,
  "massageTypes" "MassageType"[] NOT NULL,
  "isPregnant" BOOLEAN NOT NULL DEFAULT false,
  "pregnancyMonths" INTEGER,
  "familyCancer" BOOLEAN NOT NULL DEFAULT false,
  "familyCancerWho" TEXT,
  "hasImplants" BOOLEAN NOT NULL DEFAULT false,
  "implantsDetails" TEXT,
  "hadSurgery" BOOLEAN NOT NULL DEFAULT false,
  "surgeryDetails" TEXT,
  "hasHypertensionOrHypotension" BOOLEAN NOT NULL DEFAULT false,
  "bloodPressure" TEXT,
  "heavyMenstruation" BOOLEAN NOT NULL DEFAULT false,
  "heavyMenstruationDetails" TEXT,
  "hasMyoma" BOOLEAN NOT NULL DEFAULT false,
  "usesIUD" BOOLEAN NOT NULL DEFAULT false,
  "hasOvarianCyst" BOOLEAN NOT NULL DEFAULT false,
  "ovarianCystDetails" TEXT,
  "hasHernia" BOOLEAN NOT NULL DEFAULT false,
  "herniaDetails" TEXT,
  "hasPacemaker" BOOLEAN NOT NULL DEFAULT false,
  "hasRecentFracture" BOOLEAN NOT NULL DEFAULT false,
  "recentFractureDetails" TEXT,
  "hasCutsOrInjuries" BOOLEAN NOT NULL DEFAULT false,
  "cutsOrInjuriesDetails" TEXT,
  "hasBoneOrMuscleDegeneration" BOOLEAN NOT NULL DEFAULT false,
  "degenerationDetails" TEXT,
  "usesMedication" BOOLEAN NOT NULL DEFAULT false,
  "medicationDetails" TEXT,
  "isUnderTreatment" BOOLEAN NOT NULL DEFAULT false,
  "treatmentDetails" TEXT,
  "smokes" BOOLEAN NOT NULL DEFAULT false,
  "drinksAlcohol" BOOLEAN NOT NULL DEFAULT false,
  "drinksWaterDaily" BOOLEAN NOT NULL DEFAULT false,
  "waterCupsAverage" INTEGER,
  "exercises" BOOLEAN NOT NULL DEFAULT false,
  "exerciseFrequency" TEXT,
  "works" BOOLEAN NOT NULL DEFAULT false,
  "workDescription" TEXT,
  "studies" BOOLEAN NOT NULL DEFAULT false,
  "studyDescription" TEXT,
  "additionalInfo" TEXT,
  "clientSignature" TEXT NOT NULL,
  "acceptedTerms" BOOLEAN NOT NULL DEFAULT false,
  "riskLevel" "RiskLevel" NOT NULL DEFAULT 'LOW',
  "version" INTEGER NOT NULL DEFAULT 1,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Anamnesis_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Appointment" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "userId" UUID NOT NULL,
  "scheduledDate" TIMESTAMP(3) NOT NULL,
  "scheduledTime" TEXT NOT NULL,
  "status" "AppointmentStatus" NOT NULL DEFAULT 'PENDING',
  "notes" TEXT,
  "internalNotes" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Appointment_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AdminNote" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "userId" UUID NOT NULL,
  "adminId" UUID NOT NULL,
  "note" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AdminNote_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE INDEX "User_role_idx" ON "User"("role");
CREATE INDEX "User_deletedAt_idx" ON "User"("deletedAt");
CREATE UNIQUE INDEX "Anamnesis_userId_key" ON "Anamnesis"("userId");
CREATE INDEX "Anamnesis_riskLevel_idx" ON "Anamnesis"("riskLevel");
CREATE INDEX "Appointment_userId_idx" ON "Appointment"("userId");
CREATE INDEX "Appointment_scheduledDate_idx" ON "Appointment"("scheduledDate");
CREATE INDEX "Appointment_status_idx" ON "Appointment"("status");
CREATE INDEX "AdminNote_userId_idx" ON "AdminNote"("userId");
CREATE INDEX "AdminNote_adminId_idx" ON "AdminNote"("adminId");

ALTER TABLE "Anamnesis"
  ADD CONSTRAINT "Anamnesis_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Appointment"
  ADD CONSTRAINT "Appointment_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "AdminNote"
  ADD CONSTRAINT "AdminNote_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "AdminNote"
  ADD CONSTRAINT "AdminNote_adminId_fkey"
  FOREIGN KEY ("adminId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
