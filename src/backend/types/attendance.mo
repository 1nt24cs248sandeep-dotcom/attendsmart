import CommonTypes "common";

module {
  public type AttendanceRecord = {
    id : CommonTypes.AttendanceRecordId;
    studentId : CommonTypes.UserId;
    classId : CommonTypes.ClassId;
    date : CommonTypes.DateInt;
    status : CommonTypes.AttendanceStatus;
    markedBy : CommonTypes.UserId;
    timestamp : CommonTypes.Timestamp;
  };

  public type AttendanceFilter = {
    studentId : ?CommonTypes.UserId;
    classId : ?CommonTypes.ClassId;
    fromDate : ?CommonTypes.DateInt;
    toDate : ?CommonTypes.DateInt;
  };

  public type AttendancePercentage = {
    studentId : CommonTypes.UserId;
    classId : CommonTypes.ClassId;
    totalClasses : Nat;
    attended : Nat;
    percentage : Float;
  };
};
