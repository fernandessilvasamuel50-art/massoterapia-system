import { MessageCircle } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

type WhatsAppButtonProps = {
  phone: string;
  name?: string;
  compact?: boolean;
};

export function WhatsAppButton({ phone, name, compact = false }: WhatsAppButtonProps) {
  const message = name ? `Ola, ${name}. Tudo bem?` : "Ola, tudo bem?";

  return (
    <a
      href={buildWhatsAppUrl(phone, message)}
      target="_blank"
      rel="noreferrer"
      className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100"
    >
      <MessageCircle className="h-4 w-4" />
      {compact ? "WhatsApp" : "Chamar no WhatsApp"}
    </a>
  );
}
