import { ReactNode } from "react";
import { Card, CardContent, CardHeader } from "./Card";

type FormSectionProps = {
  title: string;
  description?: string;
  children: ReactNode;
};

export function FormSection({ title, description, children }: FormSectionProps) {
  return (
    <Card>
      <CardHeader>
        <h2 className="text-base font-semibold text-graphite-900">{title}</h2>
        {description ? <p className="mt-1 text-sm leading-6 text-graphite-500">{description}</p> : null}
      </CardHeader>
      <CardContent>
        <div className="grid gap-4">{children}</div>
      </CardContent>
    </Card>
  );
}
