import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, UserCheck } from "lucide-react";
import { TableSkeleton } from "../components/LoadingSkeletons";
import { StatusBadge } from "../components/StatusBadge";
import {
  useCallerStudentProfile,
  useClassesForStudent,
  useQueryAttendance,
} from "../hooks/useQueries";
import { AttendanceStatus } from "../types";
import type { AttendanceFilter } from "../types";

function intToDate(d: bigint): string {
  const s = String(d).padStart(8, "0");
  return `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;
}

export function MyAttendancePage() {
  const { data: profile, isLoading: profileLoading } =
    useCallerStudentProfile();
  const { data: classes = [], isLoading: classesLoading } =
    useClassesForStudent(profile?.id ?? null);

  const filter: AttendanceFilter = profile ? { studentId: profile.id } : {};
  const { data: records = [], isLoading: recordsLoading } =
    useQueryAttendance(filter);

  if (profileLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48 bg-muted" />
        <Skeleton className="h-40 bg-card rounded-lg" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div
        className="flex flex-col items-center gap-3 py-20 text-center"
        data-ocid="my_attendance.empty_state"
      >
        <UserCheck className="w-10 h-10 text-muted-foreground/40" />
        <p className="text-muted-foreground text-sm">
          Student profile not found. Contact your administrator.
        </p>
      </div>
    );
  }

  const totalClasses = records.length;
  const presentCount = records.filter(
    (r) => r.status === AttendanceStatus.Present,
  ).length;
  const rate =
    totalClasses > 0 ? ((presentCount / totalClasses) * 100).toFixed(1) : "—";

  return (
    <div className="space-y-6" data-ocid="my_attendance.page">
      <div>
        <h2 className="text-2xl font-bold font-display tracking-tight">
          My Attendance
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          Your personal attendance overview.
        </p>
      </div>

      {/* Profile card */}
      <Card
        className="bg-card border-border border-l-2 border-l-primary/50"
        data-ocid="my_attendance.profile.card"
      >
        <CardContent className="pt-5 flex flex-wrap gap-6">
          <div>
            <p className="text-xs uppercase tracking-widest text-muted-foreground font-mono mb-1">
              Name
            </p>
            <p className="font-semibold text-foreground font-display">
              {profile.name}
            </p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-widest text-muted-foreground font-mono mb-1">
              Department
            </p>
            <p className="text-foreground">{profile.department}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-widest text-muted-foreground font-mono mb-1">
              Year
            </p>
            <p className="font-mono text-foreground">{String(profile.year)}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-widest text-muted-foreground font-mono mb-1">
              Overall Rate
            </p>
            <p className="font-mono font-bold text-2xl text-primary">
              {rate}
              {rate !== "—" ? "%" : ""}
            </p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-widest text-muted-foreground font-mono mb-1">
              Present
            </p>
            <p className="font-mono font-bold text-success">{presentCount}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-widest text-muted-foreground font-mono mb-1">
              Total
            </p>
            <p className="font-mono font-bold text-foreground">
              {totalClasses}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Enrolled classes */}
      <Card
        className="bg-card border-border"
        data-ocid="my_attendance.classes.card"
      >
        <CardHeader className="pb-2 border-b border-border">
          <CardTitle className="text-sm font-semibold font-display text-muted-foreground uppercase tracking-widest">
            Enrolled Classes ({classes.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          {classesLoading ? (
            <Skeleton className="h-12 w-full bg-muted" />
          ) : classes.length === 0 ? (
            <div
              className="flex items-center gap-2 text-sm text-muted-foreground"
              data-ocid="my_attendance.classes.empty_state"
            >
              <BookOpen className="w-4 h-4" />
              Not enrolled in any classes.
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {classes.map((c) => (
                <span
                  key={c.id.toString()}
                  className="px-3 py-1 rounded-full bg-primary/10 border border-primary/30 text-primary text-xs font-mono"
                >
                  {c.name}
                </span>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Attendance records */}
      <Card
        className="bg-card border-border"
        data-ocid="my_attendance.records.card"
      >
        <CardHeader className="pb-2 border-b border-border">
          <CardTitle className="text-sm font-semibold font-display text-muted-foreground uppercase tracking-widest">
            Attendance History ({records.length} records)
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {recordsLoading ? (
            <div className="p-6">
              <TableSkeleton rows={5} />
            </div>
          ) : records.length === 0 ? (
            <div
              className="flex flex-col items-center gap-2 py-12 text-center"
              data-ocid="my_attendance.records.empty_state"
            >
              <UserCheck className="w-8 h-8 text-muted-foreground/40" />
              <p className="text-sm text-muted-foreground">
                No attendance records yet.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left px-5 py-3 text-xs uppercase tracking-widest text-muted-foreground font-mono">
                      Date
                    </th>
                    <th className="text-left px-5 py-3 text-xs uppercase tracking-widest text-muted-foreground font-mono">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((r, i) => (
                    <tr
                      key={r.id.toString()}
                      className="border-b border-border/50 hover:bg-muted/20 transition-smooth"
                      data-ocid={`my_attendance.item.${i + 1}`}
                    >
                      <td className="px-5 py-3 font-mono text-xs text-muted-foreground">
                        {intToDate(r.date)}
                      </td>
                      <td className="px-5 py-3">
                        <StatusBadge status={r.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
