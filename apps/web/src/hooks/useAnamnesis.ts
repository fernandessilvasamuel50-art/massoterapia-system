"use client";

import { useCallback, useEffect, useState } from "react";
import { anamnesisService } from "@/services/anamnesis.service";
import { AnamnesisRecord } from "@massoterapia/shared";

export function useAnamnesis() {
  const [anamnesis, setAnamnesis] = useState<AnamnesisRecord | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await anamnesisService.getMine();
      setAnamnesis(data);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Não foi possível carregar a ficha.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return { anamnesis, isLoading, error, reload: load, setAnamnesis };
}
