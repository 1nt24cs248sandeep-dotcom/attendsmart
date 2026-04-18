import List "mo:core/List";
import Map "mo:core/Map";
import Array "mo:core/Array";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import AccessControl "mo:caffeineai-authorization/access-control";
import CommonTypes "../types/common";
import AttendanceTypes "../types/attendance";
import UserTypes "../types/users";
import ClassTypes "../types/classes";
import ReportTypes "../types/reports";
import AttendanceLib "../lib/attendance";
import ClassLib "../lib/classes";

mixin (
  accessControlState : AccessControl.AccessControlState,
  students : Map.Map<Principal, UserTypes.StudentProfile>,
  teachers : Map.Map<Principal, UserTypes.TeacherProfile>,
  classes : List.List<ClassTypes.Class>,
  attendanceRecords : List.List<AttendanceTypes.AttendanceRecord>,
) {
  public query ({ caller }) func getDashboardStats(today : CommonTypes.DateInt) : async ReportTypes.DashboardStats {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    let totalStudents = students.size();
    let totalTeachers = teachers.size();
    let totalClasses = classes.size();
    let presentToday = AttendanceLib.countPresentToday(attendanceRecords, today);
    let absentToday = AttendanceLib.countAbsentToday(attendanceRecords, today);
    let avgAttendanceRate = AttendanceLib.avgAttendanceRate(attendanceRecords);
    {
      totalStudents;
      totalTeachers;
      totalClasses;
      presentToday;
      absentToday;
      avgAttendanceRate;
    };
  };

  public query ({ caller }) func getAttendanceReport(filter : AttendanceTypes.AttendanceFilter) : async [AttendanceTypes.AttendanceRecord] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    AttendanceLib.queryRecords(attendanceRecords, filter);
  };

  public query ({ caller }) func getClassAttendanceSummary(
    classId : CommonTypes.ClassId,
    fromDate : CommonTypes.DateInt,
    toDate : CommonTypes.DateInt,
  ) : async [AttendanceTypes.AttendancePercentage] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    let classOpt = ClassLib.getClass(classes, classId);
    switch (classOpt) {
      case null { Runtime.trap("Class not found") };
      case (?c) {
        c.enrolledStudents.map<Principal, AttendanceTypes.AttendancePercentage>(
          func(studentId) {
            // Filter records for this student+class within date range
            let relevant = attendanceRecords.filter(func(r) {
              r.studentId == studentId and r.classId == classId and r.date >= fromDate and r.date <= toDate
            });
            let total = relevant.size();
            let attended = relevant.filter(func(r) {
              switch (r.status) { case (#Present or #Late) { true }; case _ { false } }
            }).size();
            let percentage : Float = if (total == 0) { 0.0 } else {
              attended.toFloat() / total.toFloat() * 100.0
            };
            { studentId; classId; totalClasses = total; attended; percentage };
          }
        );
      };
    };
  };
};
