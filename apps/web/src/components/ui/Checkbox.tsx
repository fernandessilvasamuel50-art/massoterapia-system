"use client";

import { InputHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label: string;
  description?: string;
};

export function Checkbox({ label, description, className, ...props }: CheckboxProps) {
  return (
    <label className={cn("flex cursor-pointer items-start gap-3 rounded-lg border border-graphite-200 bg-white p-3 shadow-control transition hover:border-sage-200", className)}>
      <input
        type="checkbox"
        className="mt-1 h-4 w-4 rounded border-graphite-300 text-sage-700 focus:ring-sage-300"
        {...props}
      />
      <span className="space-y-1">
        <span className="block text-sm font-semibold text-graphite-800">{label}</span>
        {description ? <span className="block text-xs leading-5 text-graphite-500">{description}</span> : null}
      </span>
    </label>
  );
}
