import Map "mo:core/Map";
import Array "mo:core/Array";
import Principal "mo:core/Principal";
import CommonTypes "../types/common";
import UserTypes "../types/users";

module {
  public func registerStudent(
    students : Map.Map<Principal, UserTypes.StudentProfile>,
    profile : UserTypes.StudentProfile,
  ) : () {
    students.add(profile.id, profile);
  };

  public func registerTeacher(
    teachers : Map.Map<Principal, UserTypes.TeacherProfile>,
    profile : UserTypes.TeacherProfile,
  ) : () {
    teachers.add(profile.id, profile);
  };

  public func getStudent(
    students : Map.Map<Principal, UserTypes.StudentProfile>,
    id : CommonTypes.UserId,
  ) : ?UserTypes.StudentProfile {
    students.get(id);
  };

  public func getTeacher(
    teachers : Map.Map<Principal, UserTypes.TeacherProfile>,
    id : CommonTypes.UserId,
  ) : ?UserTypes.TeacherProfile {
    teachers.get(id);
  };

  public func listStudents(
    students : Map.Map<Principal, UserTypes.StudentProfile>,
  ) : [UserTypes.StudentProfile] {
    students.values().toArray();
  };

  public func listTeachers(
    teachers : Map.Map<Principal, UserTypes.TeacherProfile>,
  ) : [UserTypes.TeacherProfile] {
    teachers.values().toArray();
  };

  public func updateStudent(
    students : Map.Map<Principal, UserTypes.StudentProfile>,
    profile : UserTypes.StudentProfile,
  ) : () {
    students.add(profile.id, profile);
  };

  public func updateTeacher(
    teachers : Map.Map<Principal, UserTypes.TeacherProfile>,
    profile : UserTypes.TeacherProfile,
  ) : () {
    teachers.add(profile.id, profile);
  };

  public func deleteStudent(
    students : Map.Map<Principal, UserTypes.StudentProfile>,
    id : CommonTypes.UserId,
  ) : () {
    students.remove(id);
  };

  public func deleteTeacher(
    teachers : Map.Map<Principal, UserTypes.TeacherProfile>,
    id : CommonTypes.UserId,
  ) : () {
    teachers.remove(id);
  };
};
