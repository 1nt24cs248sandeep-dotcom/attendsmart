import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createActor } from "../backend";
import type {
  AttendanceFilter,
  AttendanceRecordId,
  AttendanceStatus,
  Class,
  ClassId,
  DateInt,
  LeaveRequestId,
  LeaveStatus,
  StudentProfile,
  TeacherProfile,
  UserId,
} from "../backend.d";

function todayDateInt(): DateInt {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth() + 1;
  const d = now.getDate();
  return BigInt(y * 10000 + m * 100 + d);
}

export { todayDateInt };

// ── Auth / Role ────────────────────────────────────────────────────────────────

export function useGetUserRole() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["userRole"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerUserRole();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useIsAdmin() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAssignRole() {
  const qc = useQueryClient();
  const { actor } = useActor(createActor);
  return useMutation({
    mutationFn: async ({
      user,
      role,
    }: { user: UserId; role: import("../backend.d").UserRole }) => {
      if (!actor) throw new Error("No actor");
      return actor.assignCallerUserRole(user, role);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["userRole"] });
      qc.invalidateQueries({ queryKey: ["isAdmin"] });
    },
  });
}

// ── Dashboard ─────────────────────────────────────────────────────────────────

export function useDashboardStats() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["dashboardStats"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getDashboardStats(todayDateInt());
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 30000,
  });
}

// ── Students ──────────────────────────────────────────────────────────────────

export function useListStudents() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["students"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listStudents();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCallerStudentProfile() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["callerStudentProfile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerStudentProfile();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useRegisterStudent() {
  const qc = useQueryClient();
  const { actor } = useActor(createActor);
  return useMutation({
    mutationFn: async (profile: StudentProfile) => {
      if (!actor) throw new Error("No actor");
      return actor.registerStudent(profile);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["students"] }),
  });
}

export function useUpdateStudent() {
  const qc = useQueryClient();
  const { actor } = useActor(createActor);
  return useMutation({
    mutationFn: async (profile: StudentProfile) => {
      if (!actor) throw new Error("No actor");
      return actor.updateStudent(profile);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["students"] }),
  });
}

export function useDeleteStudent() {
  const qc = useQueryClient();
  const { actor } = useActor(createActor);
  return useMutation({
    mutationFn: async (studentId: UserId) => {
      if (!actor) throw new Error("No actor");
      return actor.deleteStudent(studentId);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["students"] }),
  });
}

export function useClassesForStudent(studentId: UserId | null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["classesForStudent", studentId?.toString()],
    queryFn: async () => {
      if (!actor || !studentId) return [];
      return actor.getClassesForStudent(studentId);
    },
    enabled: !!actor && !isFetching && !!studentId,
  });
}

// ── Teachers ──────────────────────────────────────────────────────────────────

export function useListTeachers() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["teachers"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listTeachers();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCallerTeacherProfile() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["callerTeacherProfile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerTeacherProfile();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useRegisterTeacher() {
  const qc = useQueryClient();
  const { actor } = useActor(createActor);
  return useMutation({
    mutationFn: async (profile: TeacherProfile) => {
      if (!actor) throw new Error("No actor");
      return actor.registerTeacher(profile);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["teachers"] }),
  });
}

export function useUpdateTeacher() {
  const qc = useQueryClient();
  const { actor } = useActor(createActor);
  return useMutation({
    mutationFn: async (profile: TeacherProfile) => {
      if (!actor) throw new Error("No actor");
      return actor.updateTeacher(profile);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["teachers"] }),
  });
}

export function useDeleteTeacher() {
  const qc = useQueryClient();
  const { actor } = useActor(createActor);
  return useMutation({
    mutationFn: async (teacherId: UserId) => {
      if (!actor) throw new Error("No actor");
      return actor.deleteTeacher(teacherId);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["teachers"] }),
  });
}

// ── Classes ───────────────────────────────────────────────────────────────────

export function useListClasses() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["classes"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listClasses();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useClassesForTeacher(teacherId: UserId | null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["classesForTeacher", teacherId?.toString()],
    queryFn: async () => {
      if (!actor || !teacherId) return [];
      return actor.getClassesForTeacher(teacherId);
    },
    enabled: !!actor && !isFetching && !!teacherId,
  });
}

export function useCreateClass() {
  const qc = useQueryClient();
  const { actor } = useActor(createActor);
  return useMutation({
    mutationFn: async (params: {
      name: string;
      teacherId: UserId;
      schedule: Class["schedule"];
    }) => {
      if (!actor) throw new Error("No actor");
      return actor.createClass(params.name, params.teacherId, params.schedule);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["classes"] }),
  });
}

export function useUpdateClass() {
  const qc = useQueryClient();
  const { actor } = useActor(createActor);
  return useMutation({
    mutationFn: async (updated: Class) => {
      if (!actor) throw new Error("No actor");
      return actor.updateClass(updated);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["classes"] }),
  });
}

export function useDeleteClass() {
  const qc = useQueryClient();
  const { actor } = useActor(createActor);
  return useMutation({
    mutationFn: async (classId: ClassId) => {
      if (!actor) throw new Error("No actor");
      return actor.deleteClass(classId);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["classes"] }),
  });
}

export function useEnrollStudent() {
  const qc = useQueryClient();
  const { actor } = useActor(createActor);
  return useMutation({
    mutationFn: async ({
      classId,
      studentId,
    }: { classId: ClassId; studentId: UserId }) => {
      if (!actor) throw new Error("No actor");
      return actor.enrollStudent(classId, studentId);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["classes"] }),
  });
}

export function useUnenrollStudent() {
  const qc = useQueryClient();
  const { actor } = useActor(createActor);
  return useMutation({
    mutationFn: async ({
      classId,
      studentId,
    }: { classId: ClassId; studentId: UserId }) => {
      if (!actor) throw new Error("No actor");
      return actor.unenrollStudent(classId, studentId);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["classes"] }),
  });
}

// ── Attendance ────────────────────────────────────────────────────────────────

export function useQueryAttendance(filter: AttendanceFilter) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["attendance", JSON.stringify(filter)],
    queryFn: async () => {
      if (!actor) return [];
      return actor.queryAttendance(filter);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAttendanceReport(filter: AttendanceFilter) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["attendanceReport", JSON.stringify(filter)],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAttendanceReport(filter);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAttendancePercentage(
  studentId: UserId | null,
  classId: ClassId | null,
) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["attendancePct", studentId?.toString(), classId?.toString()],
    queryFn: async () => {
      if (!actor || !studentId || classId === null) return null;
      return actor.getAttendancePercentage(studentId, classId);
    },
    enabled: !!actor && !isFetching && !!studentId && classId !== null,
  });
}

export function useClassAttendanceSummary(
  classId: ClassId | null,
  fromDate: DateInt,
  toDate: DateInt,
) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: [
      "classAttendanceSummary",
      classId?.toString(),
      fromDate.toString(),
      toDate.toString(),
    ],
    queryFn: async () => {
      if (!actor || classId === null) return [];
      return actor.getClassAttendanceSummary(classId, fromDate, toDate);
    },
    enabled: !!actor && !isFetching && classId !== null,
  });
}

export function useMarkAttendance() {
  const qc = useQueryClient();
  const { actor } = useActor(createActor);
  return useMutation({
    mutationFn: async (params: {
      studentId: UserId;
      classId: ClassId;
      date: DateInt;
      status: AttendanceStatus;
    }) => {
      if (!actor) throw new Error("No actor");
      return actor.markAttendance(
        params.studentId,
        params.classId,
        params.date,
        params.status,
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["attendance"] });
      qc.invalidateQueries({ queryKey: ["dashboardStats"] });
    },
  });
}

export function useUpdateAttendance() {
  const qc = useQueryClient();
  const { actor } = useActor(createActor);
  return useMutation({
    mutationFn: async ({
      recordId,
      status,
    }: { recordId: AttendanceRecordId; status: AttendanceStatus }) => {
      if (!actor) throw new Error("No actor");
      return actor.updateAttendance(recordId, status);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["attendance"] }),
  });
}

// ── Leave Requests ────────────────────────────────────────────────────────────

export function useMyLeaveRequests() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["myLeaveRequests"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyLeaveRequests();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useListPendingLeaves() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["pendingLeaves"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listPendingLeaveRequests();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useListAllLeaves() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["allLeaves"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listAllLeaveRequests();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSubmitLeaveRequest() {
  const qc = useQueryClient();
  const { actor } = useActor(createActor);
  return useMutation({
    mutationFn: async (params: {
      startDate: DateInt;
      endDate: DateInt;
      reason: string;
    }) => {
      if (!actor) throw new Error("No actor");
      return actor.submitLeaveRequest(
        params.startDate,
        params.endDate,
        params.reason,
      );
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["myLeaveRequests"] }),
  });
}

export function useReviewLeaveRequest() {
  const qc = useQueryClient();
  const { actor } = useActor(createActor);
  return useMutation({
    mutationFn: async ({
      leaveId,
      status,
    }: { leaveId: LeaveRequestId; status: LeaveStatus }) => {
      if (!actor) throw new Error("No actor");
      return actor.reviewLeaveRequest(leaveId, status);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["pendingLeaves"] });
      qc.invalidateQueries({ queryKey: ["allLeaves"] });
    },
  });
}
