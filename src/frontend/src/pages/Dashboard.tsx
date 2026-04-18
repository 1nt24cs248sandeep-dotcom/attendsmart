import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BookOpen,
  CheckCircle,
  GraduationCap,
  TrendingUp,
  Users,
  XCircle,
} from "lucide-react";
import { motion } from "motion/react";
import { useDashboardStats } from "../hooks/useQueries";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  accent?: string;
  index: number;
}

function StatCard({
  label,
  value,
  icon,
  accent = "text-primary",
  index,
}: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.08 }}
    >
      <Card className="bg-card border-border hover:scale-[1.01] transition-smooth cursor-default border-l-2 border-l-primary/40">
        <CardContent className="p-5">
          <div className="flex items-start justify-between mb-3">
            <span className="text-xs uppercase tracking-widest text-muted-foreground font-mono">
              {label}
            </span>
            <span className={accent}>{icon}</span>
          </div>
          <p className="text-3xl font-bold font-mono text-foreground tabular-nums">
            {value}
          </p>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export function Dashboard() {
  const { data: stats, isLoading } = useDashboardStats();

  const rate = stats ? `${(stats.avgAttendanceRate * 100).toFixed(1)}%` : "—";

  return (
    <div className="space-y-8" data-ocid="dashboard.page">
      <div>
        <h2 className="text-2xl font-bold font-display tracking-tight text-foreground">
          Overview
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          Real-time attendance statistics for today.
        </p>
      </div>

      {/* Stats grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {["a", "b", "c", "d", "e", "f"].map((k) => (
            <Skeleton key={k} className="h-28 rounded-lg bg-card" />
          ))}
        </div>
      ) : (
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4"
          data-ocid="dashboard.stats.section"
        >
          <StatCard
            label="Total Students"
            value={String(stats?.totalStudents ?? 0)}
            icon={<Users className="w-4 h-4" />}
            index={0}
          />
          <StatCard
            label="Teachers"
            value={String(stats?.totalTeachers ?? 0)}
            icon={<GraduationCap className="w-4 h-4" />}
            index={1}
          />
          <StatCard
            label="Classes"
            value={String(stats?.totalClasses ?? 0)}
            icon={<BookOpen className="w-4 h-4" />}
            index={2}
          />
          <StatCard
            label="Present Today"
            value={String(stats?.presentToday ?? 0)}
            icon={<CheckCircle className="w-4 h-4" />}
            accent="text-success"
            index={3}
          />
          <StatCard
            label="Absent Today"
            value={String(stats?.absentToday ?? 0)}
            icon={<XCircle className="w-4 h-4" />}
            accent="text-destructive"
            index={4}
          />
          <StatCard
            label="Avg Rate"
            value={rate}
            icon={<TrendingUp className="w-4 h-4" />}
            accent="text-warning"
            index={5}
          />
        </div>
      )}

      {/* Quick summary */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.5 }}
      >
        <Card
          className="bg-card border-border"
          data-ocid="dashboard.summary.card"
        >
          <CardHeader className="pb-2 border-b border-border">
            <CardTitle className="text-base font-semibold font-display">
              Today's Snapshot
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-5">
            {isLoading ? (
              <Skeleton className="h-16 w-full bg-muted" />
            ) : stats ? (
              <div className="flex flex-wrap gap-6">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-success" />
                  <span className="text-sm text-muted-foreground">
                    Present:
                  </span>
                  <span className="font-mono font-bold text-success">
                    {String(stats.presentToday)}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-destructive" />
                  <span className="text-sm text-muted-foreground">Absent:</span>
                  <span className="font-mono font-bold text-destructive">
                    {String(stats.absentToday)}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-primary" />
                  <span className="text-sm text-muted-foreground">
                    Avg Attendance Rate:
                  </span>
                  <span className="font-mono font-bold text-primary">
                    {rate}
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No data available yet.
              </p>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
