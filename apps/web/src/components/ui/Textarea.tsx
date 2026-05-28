"use client";

import { forwardRef, TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label?: string;
  error?: string;
  hint?: string;
};

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, error, hint, className, id, ...props },
  ref
) {
  const inputId = id ?? props.name;

  return (
    <label className="block space-y-2" htmlFor={inputId}>
      {label ? <span className="text-sm font-semibold text-graphite-700">{label}</span> : null}
      <textarea
        ref={ref}
        id={inputId}
        className={cn(
          "min-h-28 w-full resize-y rounded-lg border border-graphite-200 bg-white px-3 py-3 text-sm text-graphite-900 shadow-control outline-none transition placeholder:text-graphite-400 focus:border-sage-400 focus:ring-4 focus:ring-sage-100",
          error && "border-red-300 focus:border-red-400 focus:ring-red-100",
          className
        )}
        {...props}
      />
      {hint ? <span className="block text-xs text-graphite-500">{hint}</span> : null}
      {error ? <span className="block text-xs font-medium text-red-600">{error}</span> : null}
    </label>
  );
});
