import List "mo:core/List";
import Principal "mo:core/Principal";
import CommonTypes "../types/common";
import ClassTypes "../types/classes";

module {
  public func createClass(
    classes : List.List<ClassTypes.Class>,
    nextId : Nat,
    name : Text,
    teacherId : CommonTypes.UserId,
    schedule : [ClassTypes.Schedule],
  ) : ClassTypes.Class {
    let newClass : ClassTypes.Class = {
      id = nextId;
      name;
      teacherId;
      enrolledStudents = [];
      schedule;
    };
    classes.add(newClass);
    newClass;
  };

  public func getClass(
    classes : List.List<ClassTypes.Class>,
    id : CommonTypes.ClassId,
  ) : ?ClassTypes.Class {
    classes.find(func(c) { c.id == id });
  };

  public func listClasses(
    classes : List.List<ClassTypes.Class>,
  ) : [ClassTypes.Class] {
    classes.toArray();
  };

  public func updateClass(
    classes : List.List<ClassTypes.Class>,
    updated : ClassTypes.Class,
  ) : () {
    classes.mapInPlace(func(c) {
      if (c.id == updated.id) { updated } else { c }
    });
  };

  public func deleteClass(
    classes : List.List<ClassTypes.Class>,
    id : CommonTypes.ClassId,
  ) : () {
    let filtered = classes.filter(func(c) { c.id != id });
    classes.clear();
    classes.append(filtered);
  };

  public func enrollStudent(
    classes : List.List<ClassTypes.Class>,
    classId : CommonTypes.ClassId,
    studentId : CommonTypes.UserId,
  ) : () {
    classes.mapInPlace(func(c) {
      if (c.id == classId) {
        let alreadyEnrolled = c.enrolledStudents.find(func s = s == studentId);
        switch (alreadyEnrolled) {
          case (?_) { c };
          case null {
            { c with enrolledStudents = c.enrolledStudents.concat([studentId]) }
          };
        };
      } else { c }
    });
  };

  public func unenrollStudent(
    classes : List.List<ClassTypes.Class>,
    classId : CommonTypes.ClassId,
    studentId : CommonTypes.UserId,
  ) : () {
    classes.mapInPlace(func(c) {
      if (c.id == classId) {
        { c with enrolledStudents = c.enrolledStudents.filter(func s = s != studentId) }
      } else { c }
    });
  };

  public func getClassesForStudent(
    classes : List.List<ClassTypes.Class>,
    studentId : CommonTypes.UserId,
  ) : [ClassTypes.Class] {
    classes.filter(func(c) {
      c.enrolledStudents.find(func s = s == studentId) != null
    }).toArray();
  };

  public func getClassesForTeacher(
    classes : List.List<ClassTypes.Class>,
    teacherId : CommonTypes.UserId,
  ) : [ClassTypes.Class] {
    classes.filter(func(c) { c.teacherId == teacherId }).toArray();
  };
};
