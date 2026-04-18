import { Badge } from "@/components/ui/badge";
import { AttendanceStatus, LeaveStatus } from "../types";

interface StatusBadgeProps {
  status: AttendanceStatus | LeaveStatus | string;
}

const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  [AttendanceStatus.Present]: {
    label: "Present",
    className: "bg-status-present border-0",
  },
  [AttendanceStatus.Absent]: {
    label: "Absent",
    className: "bg-status-absent border-0",
  },
  [AttendanceStatus.Late]: {
    label: "Late",
    className: "bg-status-late border-0",
  },
  [AttendanceStatus.Excused]: {
    label: "Excused",
    className: "bg-status-excused border-0",
  },
  [LeaveStatus.Approved]: {
    label: "Approved",
    className: "bg-status-present border-0",
  },
  [LeaveStatus.Rejected]: {
    label: "Rejected",
    className: "bg-status-absent border-0",
  },
  [LeaveStatus.Pending]: {
    label: "Pending",
    className: "bg-status-late border-0",
  },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status] ?? {
    label: status,
    className: "bg-muted text-muted-foreground border-0",
  };
  return (
    <Badge className={`text-xs font-mono rounded-full ${config.className}`}>
      {config.label}
    </Badge>
  );
}
