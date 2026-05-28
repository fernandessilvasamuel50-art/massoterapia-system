import { ReactNode } from "react";
import { FileText } from "lucide-react";

type EmptyStateProps = {
  title: string;
  description: string;
  action?: ReactNode;
};

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="rounded-lg border border-dashed border-graphite-200 bg-white p-8 text-center shadow-control">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-sage-50 text-sage-700">
        <FileText className="h-5 w-5" />
      </div>
      <h2 className="mt-4 text-lg font-semibold text-graphite-900">{title}</h2>
      <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-graphite-500">{description}</p>
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  );
}
