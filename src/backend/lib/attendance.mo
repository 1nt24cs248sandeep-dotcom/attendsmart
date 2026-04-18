import List "mo:core/List";
import CommonTypes "../types/common";
import AttendanceTypes "../types/attendance";

module {
  public func markAttendance(
    records : List.List<AttendanceTypes.AttendanceRecord>,
    nextId : Nat,
    studentId : CommonTypes.UserId,
    classId : CommonTypes.ClassId,
    date : CommonTypes.DateInt,
    status : CommonTypes.AttendanceStatus,
    markedBy : CommonTypes.UserId,
    timestamp : CommonTypes.Timestamp,
  ) : AttendanceTypes.AttendanceRecord {
    let record : AttendanceTypes.AttendanceRecord = {
      id = nextId;
      studentId;
      classId;
      date;
      status;
      markedBy;
      timestamp;
    };
    records.add(record);
    record;
  };

  public func hasDuplicate(
    records : List.List<AttendanceTypes.AttendanceRecord>,
    studentId : CommonTypes.UserId,
    classId : CommonTypes.ClassId,
    date : CommonTypes.DateInt,
  ) : Bool {
    records.find(func(r) {
      r.studentId == studentId and r.classId == classId and r.date == date
    }) != null;
  };

  public func getRecord(
    records : List.List<AttendanceTypes.AttendanceRecord>,
    id : CommonTypes.AttendanceRecordId,
  ) : ?AttendanceTypes.AttendanceRecord {
    records.find(func(r) { r.id == id });
  };

  public func updateRecord(
    records : List.List<AttendanceTypes.AttendanceRecord>,
    id : CommonTypes.AttendanceRecordId,
    status : CommonTypes.AttendanceStatus,
  ) : () {
    records.mapInPlace(func(r) {
      if (r.id == id) { { r with status } } else { r }
    });
  };

  public func queryRecords(
    records : List.List<AttendanceTypes.AttendanceRecord>,
    filter : AttendanceTypes.AttendanceFilter,
  ) : [AttendanceTypes.AttendanceRecord] {
    records.filter(func(r) {
      let studentMatch = switch (filter.studentId) {
        case (?sid) { r.studentId == sid };
        case null { true };
      };
      let classMatch = switch (filter.classId) {
        case (?cid) { r.classId == cid };
        case null { true };
      };
      let fromMatch = switch (filter.fromDate) {
        case (?from) { r.date >= from };
        case null { true };
      };
      let toMatch = switch (filter.toDate) {
        case (?to) { r.date <= to };
        case null { true };
      };
      studentMatch and classMatch and fromMatch and toMatch
    }).toArray();
  };

  public func calculatePercentage(
    records : List.List<AttendanceTypes.AttendanceRecord>,
    studentId : CommonTypes.UserId,
    classId : CommonTypes.ClassId,
  ) : AttendanceTypes.AttendancePercentage {
    let relevant = records.filter(func(r) {
      r.studentId == studentId and r.classId == classId
    });
    let total = relevant.size();
    let attended = relevant.filter(func(r) {
      switch (r.status) {
        case (#Present or #Late) { true };
        case _ { false };
      }
    }).size();
    let percentage : Float = if (total == 0) { 0.0 } else {
      attended.toFloat() / total.toFloat() * 100.0
    };
    { studentId; classId; totalClasses = total; attended; percentage };
  };

  public func countPresentToday(
    records : List.List<AttendanceTypes.AttendanceRecord>,
    today : CommonTypes.DateInt,
  ) : Nat {
    records.filter(func(r) {
      r.date == today and (switch (r.status) { case (#Present) { true }; case _ { false } })
    }).size();
  };

  public func countAbsentToday(
    records : List.List<AttendanceTypes.AttendanceRecord>,
    today : CommonTypes.DateInt,
  ) : Nat {
    records.filter(func(r) {
      r.date == today and (switch (r.status) { case (#Absent) { true }; case _ { false } })
    }).size();
  };

  public func avgAttendanceRate(
    records : List.List<AttendanceTypes.AttendanceRecord>,
  ) : Float {
    let total = records.size();
    if (total == 0) { return 0.0 };
    let attended = records.filter(func(r) {
      switch (r.status) {
        case (#Present or #Late) { true };
        case _ { false };
      }
    }).size();
    attended.toFloat() / total.toFloat() * 100.0;
  };
};
