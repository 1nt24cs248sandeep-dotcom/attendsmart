import CommonTypes "common";

module {
  public type StudentProfile = {
    id : CommonTypes.UserId;
    name : Text;
    email : Text;
    department : Text;
    year : Nat;
  };

  public type TeacherProfile = {
    id : CommonTypes.UserId;
    name : Text;
    email : Text;
    department : Text;
    subjects : [Text];
  };

  public type AdminProfile = {
    id : CommonTypes.UserId;
    name : Text;
    email : Text;
  };
};
