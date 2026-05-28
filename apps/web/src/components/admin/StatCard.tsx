import { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui";

type StatCardProps = {
  title: string;
  value: number;
  icon: LucideIcon;
  accent?: "sage" | "linen" | "red" | "amber";
};

const accentClasses = {
  sage: "bg-sage-50 text-sage-800",
  linen: "bg-linen-100 text-graphite-800",
  red: "bg-red-50 text-red-700",
  amber: "bg-amber-50 text-amber-700"
};

export function StatCard({ title, value, icon: Icon, accent = "sage" }: StatCardProps) {
  return (
    <Card>
      <CardContent className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-graphite-500">{title}</p>
          <p className="mt-2 text-3xl font-semibold text-graphite-900">{value}</p>
        </div>
        <div className={`flex h-12 w-12 items-center justify-center rounded-lg ${accentClasses[accent]}`}>
          <Icon className="h-5 w-5" />
        </div>
      </CardContent>
    </Card>
  );
}
