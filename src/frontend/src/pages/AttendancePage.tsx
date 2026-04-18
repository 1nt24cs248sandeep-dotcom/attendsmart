import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ClipboardCheck } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { TableSkeleton } from "../components/LoadingSkeletons";
import { StatusBadge } from "../components/StatusBadge";
import {
  useListClasses,
  useListStudents,
  useMarkAttendance,
  useQueryAttendance,
} from "../hooks/useQueries";
import { AttendanceStatus } from "../types";
import type { ClassId } from "../types";

function dateToInt(dateStr: string): bigint {
  const [y, m, d] = dateStr.split("-").map(Number);
  return BigInt(y * 10000 + m * 100 + d);
}

function todayStr() {
  const n = new Date();
  return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
}

export function AttendancePage() {
  const { data: classes = [] } = useListClasses();
  const { data: students = [] } = useListStudents();
  const mark = useMarkAttendance();

  const [selectedClass, setSelectedClass] = useState<string>("");
  const [selectedDate, setSelectedDate] = useState<string>(todayStr());
  const [statusMap, setStatusMap] = useState<Record<string, AttendanceStatus>>(
    {},
  );

  const classId: ClassId | null = selectedClass ? BigInt(selectedClass) : null;
  const dateInt = dateToInt(selectedDate);

  const { data: existingRecords = [], isLoading: recordsLoading } =
    useQueryAttendance(
      classId !== null ? { classId, fromDate: dateInt, toDate: dateInt } : {},
    );

  const selectedClassData = classes.find(
    (c) => c.id.toString() === selectedClass,
  );
  const enrolledIds =
    selectedClassData?.enrolledStudents.map((id) => id.toString()) ?? [];
  const enrolledStudents = students.filter((s) =>
    enrolledIds.includes(s.id.toString()),
  );

  function getStatus(studentId: string): AttendanceStatus {
    if (statusMap[studentId]) return statusMap[studentId];
    const existing = existingRecords.find(
      (r) => r.studentId.toString() === studentId,
    );
    return existing?.status ?? AttendanceStatus.Present;
  }

  async function handleMarkAll() {
    if (!classId) return;
    let errors = 0;
    for (const s of enrolledStudents) {
      const sid = s.id.toString();
      try {
        await mark.mutateAsync({
          studentId: s.id,
          classId,
          date: dateInt,
          status: getStatus(sid),
        });
      } catch {
        errors++;
      }
    }
    if (errors > 0) toast.error(`${errors} records failed`);
    else toast.success("Attendance saved");
  }

  return (
    <div className="space-y-6" data-ocid="attendance.page">
      <div>
        <h2 className="text-2xl font-bold font-display tracking-tight">
          Mark Attendance
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          Select a class and date, then mark each student.
        </p>
      </div>

      <Card className="bg-card border-border">
        <CardContent className="pt-5 flex flex-wrap gap-4">
          <div className="space-y-1 flex-1 min-w-48">
            <Label>Class</Label>
            <Select value={selectedClass} onValueChange={setSelectedClass}>
              <SelectTrigger
                className="bg-background border-border"
                data-ocid="attendance.class.select"
              >
                <SelectValue placeholder="Select class" />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border">
                {classes.map((c) => (
                  <SelectItem key={c.id.toString()} value={c.id.toString()}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1 flex-1 min-w-48">
            <Label htmlFor="att-date">Date</Label>
            <input
              id="att-date"
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="flex h-9 w-full rounded-md border border-border bg-background px-3 py-1 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              data-ocid="attendance.date.input"
            />
          </div>
        </CardContent>
      </Card>

      {selectedClass && (
        <Card
          className="bg-card border-border"
          data-ocid="attendance.roster.card"
        >
          <CardHeader className="pb-2 border-b border-border flex-row items-center justify-between">
            <CardTitle className="text-sm font-semibold font-display text-muted-foreground uppercase tracking-widest">
              {selectedClassData?.name} · {selectedDate}
            </CardTitle>
            <Button
              type="button"
              size="sm"
              onClick={handleMarkAll}
              disabled={mark.isPending || enrolledStudents.length === 0}
              className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
              data-ocid="attendance.save_button"
            >
              <ClipboardCheck className="w-4 h-4" /> Save Attendance
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            {recordsLoading ? (
              <div className="p-6">
                <TableSkeleton rows={4} />
              </div>
            ) : enrolledStudents.length === 0 ? (
              <div
                className="flex flex-col items-center gap-2 py-12 text-center"
                data-ocid="attendance.empty_state"
              >
                <ClipboardCheck className="w-8 h-8 text-muted-foreground/40" />
                <p className="text-sm text-muted-foreground">
                  No students enrolled in this class.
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
                        Dept
                      </th>
                      <th className="text-left px-5 py-3 text-xs uppercase tracking-widest text-muted-foreground font-mono">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {enrolledStudents.map((s, i) => {
                      const sid = s.id.toString();
                      const currentStatus = getStatus(sid);
                      return (
                        <tr
                          key={sid}
                          className="border-b border-border/50 hover:bg-muted/20 transition-smooth"
                          data-ocid={`attendance.item.${i + 1}`}
                        >
                          <td className="px-5 py-3 font-medium text-foreground">
                            {s.name}
                          </td>
                          <td className="px-5 py-3 text-muted-foreground text-xs">
                            {s.department}
                          </td>
                          <td className="px-5 py-3">
                            <div className="flex gap-1.5 flex-wrap">
                              {Object.values(AttendanceStatus).map((status) => (
                                <button
                                  key={status}
                                  type="button"
                                  onClick={() =>
                                    setStatusMap((p) => ({
                                      ...p,
                                      [sid]: status,
                                    }))
                                  }
                                  className={`px-3 py-1 rounded-full text-xs font-mono transition-smooth border ${
                                    currentStatus === status
                                      ? status === AttendanceStatus.Present
                                        ? "bg-status-present border-success/40"
                                        : status === AttendanceStatus.Absent
                                          ? "bg-status-absent border-destructive/40"
                                          : status === AttendanceStatus.Late
                                            ? "bg-status-late border-warning/40"
                                            : "bg-status-excused border-primary/40"
                                      : "bg-muted/40 text-muted-foreground border-border hover:bg-muted/80"
                                  }`}
                                  data-ocid={`attendance.status_${status.toLowerCase()}.${i + 1}`}
                                >
                                  {status}
                                </button>
                              ))}
                            </div>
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
      )}
    </div>
  );
}
