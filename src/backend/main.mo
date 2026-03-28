import Map "mo:core/Map";
import Text "mo:core/Text";
import Time "mo:core/Time";
import List "mo:core/List";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import MixinStorage "blob-storage/Mixin";
import MixinAuthorization "authorization/MixinAuthorization";
import Storage "blob-storage/Storage";
import AccessControl "authorization/access-control";

actor {
  type Friend = {
    name : Text;
    phone : Text;
    photoKey : ?Text;
    notes : ?Text;
    createdAt : Time.Time;
    updatedAt : ?Time.Time;
  };

  module Friend {
    public func compare(friend1 : Friend, friend2 : Friend) : Order.Order {
      Text.compare(friend1.name, friend2.name);
    };
  };

  include MixinStorage();

  type UserProfile = {
    name : Text;
  };

  // Authorization
  let accessControlState = AccessControl.initState();

  include MixinAuthorization(accessControlState);

  // User Profile
  let userProfiles = Map.empty<Principal, UserProfile>();

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Owner -> FriendId -> FriendData
  let userFriends = Map.empty<Principal, Map.Map<Text, Friend>>();

  // Friend CRUD operations
  public shared ({ caller }) func addFriend(friend : Friend) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add friends");
    };
    let id = friend.name;
    let friendData : Friend = {
      friend with
      createdAt = Time.now();
    };
    switch (userFriends.get(caller)) {
      case (null) {
        let newFriendsMap = Map.singleton<Text, Friend>(id, friendData);
        userFriends.add(caller, newFriendsMap);
      };
      case (?friendsMap) {
        friendsMap.add(id, friendData);
      };
    };
    id;
  };

  public query ({ caller }) func getAllFriends() : async [Friend] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view friends");
    };
    switch (userFriends.get(caller)) {
      case (null) { [] };
      case (?friendsMap) {
        friendsMap.values().toArray().sort();
      };
    };
  };

  public query ({ caller }) func searchFriends(searchTerm : Text) : async [Friend] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can search friends");
    };
    switch (userFriends.get(caller)) {
      case (null) { [] };
      case (?friendsMap) {
        let results = List.empty<Friend>();
        for (friend in friendsMap.values()) {
          if (friend.name.toLower().contains(#text(searchTerm.toLower()))) {
            results.add(friend);
          };
        };
        results.toArray().sort();
      };
    };
  };

  public shared ({ caller }) func updateFriend(id : Text, friend : Friend) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update friends");
    };
    switch (userFriends.get(caller)) {
      case (null) { Runtime.trap("Friend does not exist") };
      case (?friendsMap) {
        if (friendsMap.containsKey(id)) {
          // Create a copy of the existing friend data to preserve createdAt and other fields
          let existingFriend = switch (friendsMap.get(id)) {
            case (null) { Runtime.trap("Friend not found") };
            case (?f) { f };
          };
          let updatedFriend = { existingFriend with updatedAt = ?Time.now() };
          friendsMap.add(id, updatedFriend);
        } else {
          Runtime.trap("Friend does not exist");
        };
      };
    };
  };

  public shared ({ caller }) func deleteFriend(id : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete friends");
    };
    switch (userFriends.get(caller)) {
      case (null) { Runtime.trap("Friend does not exist") };
      case (?friendsMap) {
        friendsMap.remove(id);
      };
    };
  };

  public query ({ caller }) func getFriendPhotoReferences() : async [Text] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view photo references");
    };
    switch (userFriends.get(caller)) {
      case (null) { [] };
      case (?friendsMap) {
        let photoList = List.empty<Text>();
        for (friend in friendsMap.values()) {
          switch (friend.photoKey) {
            case (?blob) { photoList.add(blob) };
            case (null) {};
          };
        };
        photoList.toArray();
      };
    };
  };
};
