CREATE TYPE "AppointmentStatus_new" AS ENUM (
  'PENDING_ANALYSIS',
  'CONFIRMED',
  'COMPLETED',
  'CANCELLED',
  'NO_SHOW',
  'RESCHEDULE_REQUESTED'
);

ALTER TABLE "Appointment" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "Appointment"
  ALTER COLUMN "status" TYPE "AppointmentStatus_new"
  USING (
    CASE
      WHEN "status"::text = 'PENDING' THEN 'PENDING_ANALYSIS'
      ELSE "status"::text
    END::"AppointmentStatus_new"
  );
ALTER TABLE "Appointment" ALTER COLUMN "status" SET DEFAULT 'PENDING_ANALYSIS';
DROP TYPE "AppointmentStatus";
ALTER TYPE "AppointmentStatus_new" RENAME TO "AppointmentStatus";

ALTER TABLE "User"
  ADD COLUMN "addressStreet" TEXT,
  ADD COLUMN "addressNumber" TEXT,
  ADD COLUMN "addressComplement" TEXT,
  ADD COLUMN "addressNeighborhood" TEXT,
  ADD COLUMN "addressCity" TEXT,
  ADD COLUMN "addressState" TEXT,
  ADD COLUMN "addressZipCode" TEXT,
  ADD COLUMN "addressReference" TEXT;
