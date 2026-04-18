module {
  public type UserId = Principal;
  public type ClassId = Nat;
  public type AttendanceRecordId = Nat;
  public type LeaveRequestId = Nat;
  public type Timestamp = Int;
  public type DateInt = Int; // days since epoch or YYYYMMDD int

  public type AttendanceStatus = {
    #Present;
    #Absent;
    #Late;
    #Excused;
  };

  public type LeaveStatus = {
    #Pending;
    #Approved;
    #Rejected;
  };
};
