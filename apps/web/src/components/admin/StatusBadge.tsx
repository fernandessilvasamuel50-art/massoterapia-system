import { AppointmentStatus, appointmentStatusLabels } from "@massoterapia/shared";
import { Badge } from "@/components/ui";

export function StatusBadge({ status }: { status: AppointmentStatus }) {
  const tone =
    status === AppointmentStatus.CONFIRMED
      ? "green"
      : status === AppointmentStatus.PENDING_ANALYSIS || status === AppointmentStatus.RESCHEDULE_REQUESTED
        ? "amber"
        : status === AppointmentStatus.CANCELLED || status === AppointmentStatus.NO_SHOW
          ? "red"
          : "blue";

  return <Badge tone={tone}>{appointmentStatusLabels[status]}</Badge>;
}
