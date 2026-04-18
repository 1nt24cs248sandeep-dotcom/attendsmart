import List "mo:core/List";
import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import AccessControl "mo:caffeineai-authorization/access-control";
import CommonTypes "../types/common";
import AttendanceTypes "../types/attendance";
import ClassTypes "../types/classes";
import AttendanceLib "../lib/attendance";
import ClassLib "../lib/classes";

mixin (
  accessControlState : AccessControl.AccessControlState,
  attendanceRecords : List.List<AttendanceTypes.AttendanceRecord>,
  nextAttendanceId : [var Nat],
  classes : List.List<ClassTypes.Class>,
) {
  public shared ({ caller }) func markAttendance(
    studentId : CommonTypes.UserId,
    classId : CommonTypes.ClassId,
    date : CommonTypes.DateInt,
    status : CommonTypes.AttendanceStatus,
  ) : async AttendanceTypes.AttendanceRecord {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    // Teacher must own the class, or be admin
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      let classOpt = ClassLib.getClass(classes, classId);
      switch (classOpt) {
        case null { Runtime.trap("Class not found") };
        case (?c) {
          if (c.teacherId != caller) {
            Runtime.trap("Unauthorized: not the teacher of this class");
          };
        };
      };
    };
    if (AttendanceLib.hasDuplicate(attendanceRecords, studentId, classId, date)) {
      Runtime.trap("Attendance already marked for this student, class, and date");
    };
    let record = AttendanceLib.markAttendance(
      attendanceRecords,
      nextAttendanceId[0],
      studentId,
      classId,
      date,
      status,
      caller,
      Time.now(),
    );
    nextAttendanceId[0] += 1;
    record;
  };

  public shared ({ caller }) func updateAttendance(
    recordId : CommonTypes.AttendanceRecordId,
    status : CommonTypes.AttendanceStatus,
  ) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    // Teacher may only update records they originally marked, admin can update any
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      let recOpt = AttendanceLib.getRecord(attendanceRecords, recordId);
      switch (recOpt) {
        case null { Runtime.trap("Record not found") };
        case (?r) {
          if (r.markedBy != caller) {
            Runtime.trap("Unauthorized: can only update records you marked");
          };
        };
      };
    };
    AttendanceLib.updateRecord(attendanceRecords, recordId, status);
  };

  public query ({ caller }) func getAttendanceRecord(recordId : CommonTypes.AttendanceRecordId) : async ?AttendanceTypes.AttendanceRecord {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    AttendanceLib.getRecord(attendanceRecords, recordId);
  };

  public query ({ caller }) func queryAttendance(filter : AttendanceTypes.AttendanceFilter) : async [AttendanceTypes.AttendanceRecord] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    AttendanceLib.queryRecords(attendanceRecords, filter);
  };

  public query ({ caller }) func getAttendancePercentage(
    studentId : CommonTypes.UserId,
    classId : CommonTypes.ClassId,
  ) : async AttendanceTypes.AttendancePercentage {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    AttendanceLib.calculatePercentage(attendanceRecords, studentId, classId);
  };
};
