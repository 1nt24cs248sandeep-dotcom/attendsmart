import List "mo:core/List";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import AccessControl "mo:caffeineai-authorization/access-control";
import CommonTypes "../types/common";
import LeaveTypes "../types/leaves";
import LeaveLib "../lib/leaves";

mixin (
  accessControlState : AccessControl.AccessControlState,
  leaveRequests : List.List<LeaveTypes.LeaveRequest>,
  nextLeaveId : [var Nat],
) {
  public shared ({ caller }) func submitLeaveRequest(
    startDate : CommonTypes.DateInt,
    endDate : CommonTypes.DateInt,
    reason : Text,
  ) : async LeaveTypes.LeaveRequest {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: must be logged in");
    };
    let request = LeaveLib.submitLeave(
      leaveRequests,
      nextLeaveId[0],
      caller,
      startDate,
      endDate,
      reason,
      Time.now(),
    );
    nextLeaveId[0] += 1;
    request;
  };

  public shared ({ caller }) func reviewLeaveRequest(
    leaveId : CommonTypes.LeaveRequestId,
    status : CommonTypes.LeaveStatus,
  ) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: only admins may approve or reject leave requests");
    };
    LeaveLib.reviewLeave(leaveRequests, leaveId, caller, status);
  };

  public query ({ caller }) func getLeaveRequest(leaveId : CommonTypes.LeaveRequestId) : async ?LeaveTypes.LeaveRequest {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    LeaveLib.getLeaveRequest(leaveRequests, leaveId);
  };

  public query ({ caller }) func getMyLeaveRequests() : async [LeaveTypes.LeaveRequest] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    LeaveLib.listLeavesByStudent(leaveRequests, caller);
  };

  public query ({ caller }) func listPendingLeaveRequests() : async [LeaveTypes.LeaveRequest] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    LeaveLib.listPendingLeaves(leaveRequests);
  };

  public query ({ caller }) func listAllLeaveRequests() : async [LeaveTypes.LeaveRequest] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    LeaveLib.listAllLeaves(leaveRequests);
  };

  public query ({ caller }) func getStudentLeaveRequests(studentId : CommonTypes.UserId) : async [LeaveTypes.LeaveRequest] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    // Students can only see their own; admin/teacher can see any
    if (caller != studentId and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: can only view your own leave requests");
    };
    LeaveLib.listLeavesByStudent(leaveRequests, studentId);
  };
};
