import CommonTypes "common";

module {
  public type LeaveRequest = {
    id : CommonTypes.LeaveRequestId;
    studentId : CommonTypes.UserId;
    startDate : CommonTypes.DateInt;
    endDate : CommonTypes.DateInt;
    reason : Text;
    status : CommonTypes.LeaveStatus;
    reviewedBy : ?CommonTypes.UserId;
    submittedAt : CommonTypes.Timestamp;
  };
};
