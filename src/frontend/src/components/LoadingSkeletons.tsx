import { Skeleton } from "@/components/ui/skeleton";

export function PageSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Skeleton className="h-8 w-48 bg-muted" />
        <Skeleton className="h-9 w-28 bg-muted" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {["s1", "s2", "s3", "s4"].map((k) => (
          <Skeleton key={k} className="h-28 rounded-lg bg-card" />
        ))}
      </div>
      <Skeleton className="h-64 rounded-lg bg-card" />
    </div>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  const keys = Array.from({ length: rows }, (_, i) => `row-${i}`);
  return (
    <div className="space-y-2">
      {keys.map((k) => (
        <Skeleton key={k} className="h-12 w-full rounded bg-muted" />
      ))}
    </div>
  );
}
