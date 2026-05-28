import { AppointmentStatus, appointmentStatusLabels, RiskLevel, riskLevelLabels } from "@massoterapia/shared";

export function formatDate(value?: string | Date | null) {
  if (!value) {
    return "-";
  }

  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  }).format(new Date(value));
}

export function formatDateTime(value?: string | Date | null) {
  if (!value) {
    return "-";
  }

  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
}

export function statusLabel(status: AppointmentStatus) {
  return appointmentStatusLabels[status];
}

export function riskLabel(risk?: RiskLevel | null) {
  return risk ? riskLevelLabels[risk] : "Sem ficha";
}
