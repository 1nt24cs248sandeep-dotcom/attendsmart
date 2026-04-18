import CommonTypes "common";

module {
  public type Schedule = {
    dayOfWeek : Text;
    startTime : Text;
    endTime : Text;
  };

  public type Class = {
    id : CommonTypes.ClassId;
    name : Text;
    teacherId : CommonTypes.UserId;
    enrolledStudents : [CommonTypes.UserId];
    schedule : [Schedule];
  };
};
