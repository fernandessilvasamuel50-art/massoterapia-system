import { AppointmentRecord } from "@massoterapia/shared";
import { Card, CardContent } from "@/components/ui";
import { StatusBadge } from "@/components/admin";
import { formatDate } from "@/lib/format";

export function AppointmentList({ appointments }: { appointments: AppointmentRecord[] }) {
  return (
    <div className="grid gap-3">
      {appointments.map((appointment) => (
        <Card key={appointment.id}>
          <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold text-graphite-900">
                {formatDate(appointment.scheduledDate)} às {appointment.scheduledTime}
              </p>
              <p className="mt-1 text-sm text-graphite-500">{appointment.notes || "Sem observações do cliente."}</p>
            </div>
            <StatusBadge status={appointment.status} />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
