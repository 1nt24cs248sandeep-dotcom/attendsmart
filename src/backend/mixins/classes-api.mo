import List "mo:core/List";
import Runtime "mo:core/Runtime";
import AccessControl "mo:caffeineai-authorization/access-control";
import CommonTypes "../types/common";
import ClassTypes "../types/classes";
import ClassLib "../lib/classes";

mixin (
  accessControlState : AccessControl.AccessControlState,
  classes : List.List<ClassTypes.Class>,
  nextClassId : [var Nat],
) {
  public shared ({ caller }) func createClass(
    name : Text,
    teacherId : CommonTypes.UserId,
    schedule : [ClassTypes.Schedule],
  ) : async ClassTypes.Class {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    let newClass = ClassLib.createClass(classes, nextClassId[0], name, teacherId, schedule);
    nextClassId[0] += 1;
    newClass;
  };

  public shared ({ caller }) func updateClass(updated : ClassTypes.Class) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    ClassLib.updateClass(classes, updated);
  };

  public shared ({ caller }) func deleteClass(classId : CommonTypes.ClassId) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    ClassLib.deleteClass(classes, classId);
  };

  public query ({ caller }) func getClass(classId : CommonTypes.ClassId) : async ?ClassTypes.Class {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    ClassLib.getClass(classes, classId);
  };

  public query ({ caller }) func listClasses() : async [ClassTypes.Class] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    ClassLib.listClasses(classes);
  };

  public shared ({ caller }) func enrollStudent(
    classId : CommonTypes.ClassId,
    studentId : CommonTypes.UserId,
  ) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    ClassLib.enrollStudent(classes, classId, studentId);
  };

  public shared ({ caller }) func unenrollStudent(
    classId : CommonTypes.ClassId,
    studentId : CommonTypes.UserId,
  ) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    ClassLib.unenrollStudent(classes, classId, studentId);
  };

  public query ({ caller }) func getClassesForStudent(studentId : CommonTypes.UserId) : async [ClassTypes.Class] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    ClassLib.getClassesForStudent(classes, studentId);
  };

  public query ({ caller }) func getClassesForTeacher(teacherId : CommonTypes.UserId) : async [ClassTypes.Class] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    ClassLib.getClassesForTeacher(classes, teacherId);
  };
};
