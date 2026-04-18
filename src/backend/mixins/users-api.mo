import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import AccessControl "mo:caffeineai-authorization/access-control";
import CommonTypes "../types/common";
import UserTypes "../types/users";
import UserLib "../lib/users";

mixin (
  accessControlState : AccessControl.AccessControlState,
  students : Map.Map<Principal, UserTypes.StudentProfile>,
  teachers : Map.Map<Principal, UserTypes.TeacherProfile>,
) {
  // Student endpoints

  // Admin or self-registration: any authenticated user may register as student
  public shared ({ caller }) func registerStudent(profile : UserTypes.StudentProfile) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: must be logged in");
    };
    // Only admin can register other students; a user can only register themselves
    if (caller != profile.id and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: can only register yourself");
    };
    UserLib.registerStudent(students, profile);
  };

  public shared ({ caller }) func updateStudent(profile : UserTypes.StudentProfile) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    if (caller != profile.id and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: can only update your own profile");
    };
    UserLib.updateStudent(students, profile);
  };

  public shared ({ caller }) func deleteStudent(studentId : CommonTypes.UserId) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    UserLib.deleteStudent(students, studentId);
  };

  public query ({ caller }) func getStudent(studentId : CommonTypes.UserId) : async ?UserTypes.StudentProfile {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    UserLib.getStudent(students, studentId);
  };

  public query ({ caller }) func listStudents() : async [UserTypes.StudentProfile] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    UserLib.listStudents(students);
  };

  public query ({ caller }) func getCallerStudentProfile() : async ?UserTypes.StudentProfile {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    UserLib.getStudent(students, caller);
  };

  // Teacher endpoints

  public shared ({ caller }) func registerTeacher(profile : UserTypes.TeacherProfile) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    UserLib.registerTeacher(teachers, profile);
  };

  public shared ({ caller }) func updateTeacher(profile : UserTypes.TeacherProfile) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    if (caller != profile.id and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: can only update your own profile");
    };
    UserLib.updateTeacher(teachers, profile);
  };

  public shared ({ caller }) func deleteTeacher(teacherId : CommonTypes.UserId) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    UserLib.deleteTeacher(teachers, teacherId);
  };

  public query ({ caller }) func getTeacher(teacherId : CommonTypes.UserId) : async ?UserTypes.TeacherProfile {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    UserLib.getTeacher(teachers, teacherId);
  };

  public query ({ caller }) func listTeachers() : async [UserTypes.TeacherProfile] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    UserLib.listTeachers(teachers);
  };

  public query ({ caller }) func getCallerTeacherProfile() : async ?UserTypes.TeacherProfile {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    UserLib.getTeacher(teachers, caller);
  };
};
