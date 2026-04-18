import Map "mo:core/Map";
import List "mo:core/List";
import Principal "mo:core/Principal";
import AccessControl "mo:caffeineai-authorization/access-control";
import MixinAuthorization "mo:caffeineai-authorization/MixinAuthorization";

import UserTypes "types/users";
import ClassTypes "types/classes";
import AttendanceTypes "types/attendance";
import LeaveTypes "types/leaves";

import UsersMixin "mixins/users-api";
import ClassesMixin "mixins/classes-api";
import AttendanceMixin "mixins/attendance-api";
import LeavesMixin "mixins/leaves-api";
import ReportsMixin "mixins/reports-api";

actor {
  // Authorization state
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User state
  let students = Map.empty<Principal, UserTypes.StudentProfile>();
  let teachers = Map.empty<Principal, UserTypes.TeacherProfile>();
  include UsersMixin(accessControlState, students, teachers);

  // Class state
  let classes = List.empty<ClassTypes.Class>();
  let nextClassId = [var 1 : Nat];
  include ClassesMixin(accessControlState, classes, nextClassId);

  // Attendance state
  let attendanceRecords = List.empty<AttendanceTypes.AttendanceRecord>();
  let nextAttendanceId = [var 1 : Nat];
  include AttendanceMixin(accessControlState, attendanceRecords, nextAttendanceId, classes);

  // Leave state
  let leaveRequests = List.empty<LeaveTypes.LeaveRequest>();
  let nextLeaveId = [var 1 : Nat];
  include LeavesMixin(accessControlState, leaveRequests, nextLeaveId);

  // Reports — shares state slices, no additional state needed
  include ReportsMixin(accessControlState, students, teachers, classes, attendanceRecords);
};
