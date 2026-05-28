import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import { ReactNode } from "react";
import { cn } from "@/lib/cn";

type AlertVariant = "info" | "success" | "warning" | "danger";

type AlertProps = {
  variant?: AlertVariant;
  title?: string;
  children: ReactNode;
};

const classes: Record<AlertVariant, string> = {
  info: "border-sage-200 bg-sage-50 text-sage-900",
  success: "border-emerald-200 bg-emerald-50 text-emerald-900",
  warning: "border-amber-200 bg-amber-50 text-amber-900",
  danger: "border-red-200 bg-red-50 text-red-900"
};

const icons: Record<AlertVariant, ReactNode> = {
  info: <Info className="h-5 w-5" />,
  success: <CheckCircle2 className="h-5 w-5" />,
  warning: <AlertCircle className="h-5 w-5" />,
  danger: <AlertCircle className="h-5 w-5" />
};

export function Alert({ variant = "info", title, children }: AlertProps) {
  return (
    <div className={cn("flex gap-3 rounded-lg border p-4 text-sm", classes[variant])}>
      <div className="mt-0.5 shrink-0">{icons[variant]}</div>
      <div className="space-y-1">
        {title ? <p className="font-semibold">{title}</p> : null}
        <div className="leading-6">{children}</div>
      </div>
    </div>
  );
}
