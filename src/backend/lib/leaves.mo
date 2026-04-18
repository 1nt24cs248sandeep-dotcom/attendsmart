import List "mo:core/List";
import Runtime "mo:core/Runtime";
import CommonTypes "../types/common";
import LeaveTypes "../types/leaves";

module {
  public func submitLeave(
    requests : List.List<LeaveTypes.LeaveRequest>,
    nextId : Nat,
    studentId : CommonTypes.UserId,
    startDate : CommonTypes.DateInt,
    endDate : CommonTypes.DateInt,
    reason : Text,
    timestamp : CommonTypes.Timestamp,
  ) : LeaveTypes.LeaveRequest {
    let request : LeaveTypes.LeaveRequest = {
      id = nextId;
      studentId;
      startDate;
      endDate;
      reason;
      status = #Pending;
      reviewedBy = null;
      submittedAt = timestamp;
    };
    requests.add(request);
    request;
  };

  public func reviewLeave(
    requests : List.List<LeaveTypes.LeaveRequest>,
    id : CommonTypes.LeaveRequestId,
    reviewerId : CommonTypes.UserId,
    status : CommonTypes.LeaveStatus,
  ) : () {
    requests.mapInPlace(func(r) {
      if (r.id == id) {
        { r with status; reviewedBy = ?reviewerId }
      } else { r }
    });
  };

  public func getLeaveRequest(
    requests : List.List<LeaveTypes.LeaveRequest>,
    id : CommonTypes.LeaveRequestId,
  ) : ?LeaveTypes.LeaveRequest {
    requests.find(func(r) { r.id == id });
  };

  public func listLeavesByStudent(
    requests : List.List<LeaveTypes.LeaveRequest>,
    studentId : CommonTypes.UserId,
  ) : [LeaveTypes.LeaveRequest] {
    requests.filter(func(r) { r.studentId == studentId }).toArray();
  };

  public func listPendingLeaves(
    requests : List.List<LeaveTypes.LeaveRequest>,
  ) : [LeaveTypes.LeaveRequest] {
    requests.filter(func(r) {
      switch (r.status) { case (#Pending) { true }; case _ { false } }
    }).toArray();
  };

  public func listAllLeaves(
    requests : List.List<LeaveTypes.LeaveRequest>,
  ) : [LeaveTypes.LeaveRequest] {
    requests.toArray();
  };
};
