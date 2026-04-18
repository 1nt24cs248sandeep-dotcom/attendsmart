import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BarChart2 } from "lucide-react";
import { useState } from "react";
import { TableSkeleton } from "../components/LoadingSkeletons";
import { StatusBadge } from "../components/StatusBadge";
import {
  useAttendanceReport,
  useListClasses,
  useListStudents,
} from "../hooks/useQueries";
import { AttendanceStatus } from "../types";
import type { AttendanceFilter, ClassId, UserId } from "../types";

function dateToInt(s: string): bigint {
  const [y, m, d] = s.split("-").map(Number);
  return BigInt(y * 10000 + m * 100 + d);
}
function todayStr() {
  const n = new Date();
  return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
}
function thirtyDaysAgoStr() {
  const n = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
}

export function ReportsPage() {
  const { data: classes = [] } = useListClasses();
  const { data: students = [] } = useListStudents();
  const [filterClass, setFilterClass] = useState<string>("all");
  const [filterStudent, setFilterStudent] = useState<string>("all");
  const [fromDate, setFromDate] = useState(thirtyDaysAgoStr());
  const [toDate, setToDate] = useState(todayStr());

  const filter: AttendanceFilter = {
    ...(filterClass !== "all"
      ? { classId: BigInt(filterClass) as ClassId }
      : {}),
    ...(filterStudent !== "all"
      ? {
          studentId: students.find((s) => s.id.toString() === filterStudent)
            ?.id as UserId,
        }
      : {}),
    fromDate: dateToInt(fromDate),
    toDate: dateToInt(toDate),
  };

  const { data: records = [], isLoading } = useAttendanceReport(filter);

  // Compute per-student percentage from records
  const studentAttendance = (() => {
    const map: Record<
      string,
      { name: string; total: number; present: number }
    > = {};
    for (const r of records) {
      const sid = r.studentId.toString();
      if (!map[sid]) {
        const name =
          students.find((s) => s.id.toString() === sid)?.name ??
          `${sid.slice(0, 8)}…`;
        map[sid] = { name, total: 0, present: 0 };
      }
      map[sid].total++;
      if (r.status === AttendanceStatus.Present) map[sid].present++;
    }
    return Object.values(map);
  })();

  function dateLabel(d: bigint): string {
    const s = String(d);
    if (s.length !== 8) return s;
    return `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;
  }

  return (
    <div className="space-y-6" data-ocid="reports.page">
      <div>
        <h2 className="text-2xl font-bold font-display tracking-tight">
          Attendance Reports
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          Filter and analyze attendance data.
        </p>
      </div>

      {/* Filters */}
      <Card className="bg-card border-border">
        <CardContent className="pt-5 flex flex-wrap gap-4">
          <div className="space-y-1 flex-1 min-w-40">
            <Label>Class</Label>
            <Select value={filterClass} onValueChange={setFilterClass}>
              <SelectTrigger
                className="bg-background border-border"
                data-ocid="reports.class.select"
              >
                <SelectValue placeholder="All classes" />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border">
                <SelectItem value="all">All Classes</SelectItem>
                {classes.map((c) => (
                  <SelectItem key={c.id.toString()} value={c.id.toString()}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1 flex-1 min-w-40">
            <Label>Student</Label>
            <Select value={filterStudent} onValueChange={setFilterStudent}>
              <SelectTrigger
                className="bg-background border-border"
                data-ocid="reports.student.select"
              >
                <SelectValue placeholder="All students" />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border">
                <SelectItem value="all">All Students</SelectItem>
                {students.map((s) => (
                  <SelectItem key={s.id.toString()} value={s.id.toString()}>
                    {s.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label htmlFor="rpt-from">From</Label>
            <input
              id="rpt-from"
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="flex h-9 w-full rounded-md border border-border bg-background px-3 py-1 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              data-ocid="reports.from_date.input"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="rpt-to">To</Label>
            <input
              id="rpt-to"
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="flex h-9 w-full rounded-md border border-border bg-background px-3 py-1 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              data-ocid="reports.to_date.input"
            />
          </div>
        </CardContent>
      </Card>

      {/* Summary per student */}
      {studentAttendance.length > 0 && (
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
          data-ocid="reports.summary.section"
        >
          {studentAttendance.map((sa) => (
            <Card
              key={sa.name}
              className="bg-card border-border border-l-2 border-l-primary/40 p-4"
            >
              <p className="text-sm font-medium text-foreground">{sa.name}</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xl font-bold font-mono text-primary">
                  {((sa.present / sa.total) * 100).toFixed(0)}%
                </span>
                <span className="text-xs text-muted-foreground">
                  {sa.present}/{sa.total} classes
                </span>
              </div>
              <div className="mt-2 h-1.5 rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full rounded-full bg-primary transition-smooth"
                  style={{ width: `${(sa.present / sa.total) * 100}%` }}
                />
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Records table */}
      <Card className="bg-card border-border" data-ocid="reports.table">
        <CardHeader className="pb-2 border-b border-border">
          <CardTitle className="text-sm font-semibold font-display text-muted-foreground uppercase tracking-widest">
            Records ({records.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6">
              <TableSkeleton rows={6} />
            </div>
          ) : records.length === 0 ? (
            <div
              className="flex flex-col items-center gap-2 py-12 text-center"
              data-ocid="reports.empty_state"
            >
              <BarChart2 className="w-8 h-8 text-muted-foreground/40" />
              <p className="text-sm text-muted-foreground">
                No records found for selected filters.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left px-5 py-3 text-xs uppercase tracking-widest text-muted-foreground font-mono">
                      Student
                    </th>
                    <th className="text-left px-5 py-3 text-xs uppercase tracking-widest text-muted-foreground font-mono">
                      Class
                    </th>
                    <th className="text-left px-5 py-3 text-xs uppercase tracking-widest text-muted-foreground font-mono">
                      Date
                    </th>
                    <th className="text-left px-5 py-3 text-xs uppercase tracking-widest text-muted-foreground font-mono">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((r, i) => {
                    const studentName =
                      students.find(
                        (s) => s.id.toString() === r.studentId.toString(),
                      )?.name ?? "—";
                    const className =
                      classes.find((c) => c.id === r.classId)?.name ?? "—";
                    return (
                      <tr
                        key={r.id.toString()}
                        className="border-b border-border/50 hover:bg-muted/20 transition-smooth"
                        data-ocid={`reports.item.${i + 1}`}
                      >
                        <td className="px-5 py-3 font-medium text-foreground">
                          {studentName}
                        </td>
                        <td className="px-5 py-3 text-muted-foreground">
                          {className}
                        </td>
                        <td className="px-5 py-3 font-mono text-xs text-muted-foreground">
                          {dateLabel(r.date)}
                        </td>
                        <td className="px-5 py-3">
                          <StatusBadge status={r.status} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
