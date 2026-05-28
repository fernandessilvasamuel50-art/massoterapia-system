"use client";

import { Loader2 } from "lucide-react";
import { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg" | "icon";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  icon?: ReactNode;
};

const variantClasses: Record<ButtonVariant, string> = {
  primary: "bg-sage-700 text-white shadow-control hover:bg-sage-800 focus-visible:ring-sage-300",
  secondary: "bg-linen-200 text-graphite-900 hover:bg-linen-300 focus-visible:ring-linen-300",
  outline: "border border-sage-200 bg-white text-sage-800 hover:bg-sage-50 focus-visible:ring-sage-200",
  ghost: "text-graphite-600 hover:bg-graphite-50 hover:text-graphite-900 focus-visible:ring-graphite-200",
  danger: "bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-200"
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 px-3 text-sm",
  md: "h-10 px-4 text-sm",
  lg: "h-12 px-5 text-base",
  icon: "h-10 w-10 p-0"
};

export function Button({
  children,
  className,
  variant = "primary",
  size = "md",
  isLoading = false,
  icon,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex shrink-0 items-center justify-center gap-2 rounded-lg font-semibold transition focus-visible:outline-none focus-visible:ring-4 disabled:cursor-not-allowed disabled:opacity-60",
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : icon}
      {size !== "icon" ? children : <span className="sr-only">{children}</span>}
    </button>
  );
}
