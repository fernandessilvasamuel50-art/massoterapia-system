"use client";

import { useCallback, useEffect, useState } from "react";
import { appointmentsService } from "@/services/appointments.service";
import { AppointmentRecord } from "@massoterapia/shared";

export function useAppointments() {
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await appointmentsService.getMine();
      setAppointments(data);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Não foi possível carregar os agendamentos.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return { appointments, isLoading, error, reload: load, setAppointments };
}
