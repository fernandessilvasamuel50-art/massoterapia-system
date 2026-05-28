import { Loader2 } from "lucide-react";

export function LoadingState({ label = "Carregando informações..." }: { label?: string }) {
  return (
    <div className="flex min-h-48 items-center justify-center rounded-lg border border-dashed border-graphite-200 bg-white/70 p-8 text-sm font-medium text-graphite-500">
      <Loader2 className="mr-2 h-4 w-4 animate-spin text-sage-700" />
      {label}
    </div>
  );
}
