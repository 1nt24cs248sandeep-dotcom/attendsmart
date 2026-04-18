export type {
  StudentProfile,
  TeacherProfile,
  Class,
  Schedule,
  AttendanceRecord,
  AttendanceFilter,
  AttendancePercentage,
  LeaveRequest,
  DashboardStats,
  ClassId,
  UserId,
  DateInt,
  AttendanceRecordId,
  LeaveRequestId,
  Timestamp,
} from "../backend.d";

export { AttendanceStatus, LeaveStatus, UserRole } from "../backend.d";

export type AppRole = "admin" | "teacher" | "student" | "pending";
