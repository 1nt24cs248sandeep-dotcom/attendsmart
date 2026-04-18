import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Class {
    id: ClassId;
    name: string;
    teacherId: UserId;
    schedule: Array<Schedule>;
    enrolledStudents: Array<UserId>;
}
export interface AttendanceFilter {
    studentId?: UserId;
    classId?: ClassId;
    toDate?: DateInt;
    fromDate?: DateInt;
}
export type Timestamp = bigint;
export interface Schedule {
    startTime: string;
    endTime: string;
    dayOfWeek: string;
}
export type AttendanceRecordId = bigint;
export interface DashboardStats {
    totalClasses: bigint;
    presentToday: bigint;
    totalStudents: bigint;
    avgAttendanceRate: number;
    totalTeachers: bigint;
    absentToday: bigint;
}
export interface TeacherProfile {
    id: UserId;
    subjects: Array<string>;
    name: string;
    email: string;
    department: string;
}
export type LeaveRequestId = bigint;
export type UserId = Principal;
export interface StudentProfile {
    id: UserId;
    name: string;
    year: bigint;
    email: string;
    department: string;
}
export interface LeaveRequest {
    id: LeaveRequestId;
    status: LeaveStatus;
    studentId: UserId;
    endDate: DateInt;
    submittedAt: Timestamp;
    reviewedBy?: UserId;
    startDate: DateInt;
    reason: string;
}
export interface AttendancePercentage {
    totalClasses: bigint;
    studentId: UserId;
    attended: bigint;
    classId: ClassId;
    percentage: number;
}
export type ClassId = bigint;
export interface AttendanceRecord {
    id: AttendanceRecordId;
    status: AttendanceStatus;
    studentId: UserId;
    date: DateInt;
    classId: ClassId;
    markedBy: UserId;
    timestamp: Timestamp;
}
export type DateInt = bigint;
export enum AttendanceStatus {
    Present = "Present",
    Late = "Late",
    Excused = "Excused",
    Absent = "Absent"
}
export enum LeaveStatus {
    Approved = "Approved",
    Rejected = "Rejected",
    Pending = "Pending"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createClass(name: string, teacherId: UserId, schedule: Array<Schedule>): Promise<Class>;
    deleteClass(classId: ClassId): Promise<void>;
    deleteStudent(studentId: UserId): Promise<void>;
    deleteTeacher(teacherId: UserId): Promise<void>;
    enrollStudent(classId: ClassId, studentId: UserId): Promise<void>;
    getAttendancePercentage(studentId: UserId, classId: ClassId): Promise<AttendancePercentage>;
    getAttendanceRecord(recordId: AttendanceRecordId): Promise<AttendanceRecord | null>;
    getAttendanceReport(filter: AttendanceFilter): Promise<Array<AttendanceRecord>>;
    getCallerStudentProfile(): Promise<StudentProfile | null>;
    getCallerTeacherProfile(): Promise<TeacherProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getClass(classId: ClassId): Promise<Class | null>;
    getClassAttendanceSummary(classId: ClassId, fromDate: DateInt, toDate: DateInt): Promise<Array<AttendancePercentage>>;
    getClassesForStudent(studentId: UserId): Promise<Array<Class>>;
    getClassesForTeacher(teacherId: UserId): Promise<Array<Class>>;
    getDashboardStats(today: DateInt): Promise<DashboardStats>;
    getLeaveRequest(leaveId: LeaveRequestId): Promise<LeaveRequest | null>;
    getMyLeaveRequests(): Promise<Array<LeaveRequest>>;
    getStudent(studentId: UserId): Promise<StudentProfile | null>;
    getStudentLeaveRequests(studentId: UserId): Promise<Array<LeaveRequest>>;
    getTeacher(teacherId: UserId): Promise<TeacherProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    listAllLeaveRequests(): Promise<Array<LeaveRequest>>;
    listClasses(): Promise<Array<Class>>;
    listPendingLeaveRequests(): Promise<Array<LeaveRequest>>;
    listStudents(): Promise<Array<StudentProfile>>;
    listTeachers(): Promise<Array<TeacherProfile>>;
    markAttendance(studentId: UserId, classId: ClassId, date: DateInt, status: AttendanceStatus): Promise<AttendanceRecord>;
    queryAttendance(filter: AttendanceFilter): Promise<Array<AttendanceRecord>>;
    registerStudent(profile: StudentProfile): Promise<void>;
    registerTeacher(profile: TeacherProfile): Promise<void>;
    reviewLeaveRequest(leaveId: LeaveRequestId, status: LeaveStatus): Promise<void>;
    submitLeaveRequest(startDate: DateInt, endDate: DateInt, reason: string): Promise<LeaveRequest>;
    unenrollStudent(classId: ClassId, studentId: UserId): Promise<void>;
    updateAttendance(recordId: AttendanceRecordId, status: AttendanceStatus): Promise<void>;
    updateClass(updated: Class): Promise<void>;
    updateStudent(profile: StudentProfile): Promise<void>;
    updateTeacher(profile: TeacherProfile): Promise<void>;
}
