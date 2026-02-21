import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";
import Storage "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";
import Stripe "stripe/stripe";
import OutCall "http-outcalls/outcall";
import Map "mo:core/Map";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import Text "mo:core/Text";
import Order "mo:core/Order";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import Int "mo:core/Int";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

  module Item {
    public func compare(item1 : Item, item2 : Item) : Order.Order {
      switch (Int.compare(item1.createdAt, item2.createdAt)) {
        case (#equal) { Text.compare(item1.id, item2.id) };
        case (order) { order };
      };
    };
  };

  module MarketplaceOrder {
    public func compare(order1 : Order, order2 : Order) : Order.Order {
      switch (Int.compare(order1.createdAt, order2.createdAt)) {
        case (#equal) { Text.compare(order1.id, order2.id) };
        case (order) { order };
      };
    };
  };

  public type UserRole = AccessControl.UserRole;

  type UserProfile = {
    displayName : Text;
    bio : Text;
    artistStatement : Text;
    profilePhotoUrl : ?Storage.ExternalBlob;
    termsAccepted : Bool;
  };

  type Item = {
    id : Text;
    artistPrincipal : Principal;
    title : Text;
    description : Text;
    category : Text;
    priceInCents : Nat;
    imageUrls : [Storage.ExternalBlob];
    active : Bool;
    createdAt : Int;
  };

  type Order = {
    id : Text;
    buyerPrincipal : Principal;
    itemId : Text;
    stripeSessionId : Text;
    status : Text;
    createdAt : Int;
  };

  let profiles = Map.empty<Principal, UserProfile>();
  let items = Map.empty<Text, Item>();
  let orders = Map.empty<Text, Order>();

  func generateUUID(counter : Nat) : Text {
    Time.now().toText() # "_" # counter.toText() # "_" # (counter * 37).toText();
  };

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    profiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    profiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    profiles.add(caller, profile);
  };

  public shared ({ caller }) func acceptTerms() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can accept terms");
    };
    switch (profiles.get(caller)) {
      case (null) { Runtime.trap("Profile not found") };
      case (?profile) {
        let updatedProfile = { profile with termsAccepted = true };
        profiles.add(caller, updatedProfile);
      };
    };
  };

  public query ({ caller }) func hasAcceptedTerms() : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can check terms acceptance");
    };
    switch (profiles.get(caller)) {
      case (null) { false };
      case (?profile) { profile.termsAccepted };
    };
  };

  func checkArtistPermission(caller : Principal, artistPrincipal : Principal) {
    if (not AccessControl.isAdmin(accessControlState, caller) and caller != artistPrincipal) {
      Runtime.trap("Only artist or admin can perform this action");
    };
  };

  public shared ({ caller }) func createItem(title : Text, description : Text, category : Text, priceInCents : Nat, imageUrls : [Storage.ExternalBlob]) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create items");
    };

    let newItem : Item = {
      id = generateUUID(items.size());
      artistPrincipal = caller;
      title;
      description;
      category;
      priceInCents;
      imageUrls;
      active = true;
      createdAt = Time.now();
    };

    items.add(newItem.id, newItem);
    newItem.id;
  };

  public shared ({ caller }) func updateItem(itemId : Text, title : Text, description : Text, category : Text, priceInCents : Nat, imageUrls : [Storage.ExternalBlob]) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update items");
    };

    switch (items.get(itemId)) {
      case (null) { Runtime.trap("Item not found") };
      case (?existingItem) {
        checkArtistPermission(caller, existingItem.artistPrincipal);
        let updatedItem = {
          existingItem with
          title;
          description;
          category;
          priceInCents;
          imageUrls;
        };
        items.add(itemId, updatedItem);
      };
    };
  };

  public shared ({ caller }) func deleteItem(itemId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete items");
    };

    switch (items.get(itemId)) {
      case (null) { Runtime.trap("Item not found") };
      case (?item) {
        checkArtistPermission(caller, item.artistPrincipal);
        let updatedItem = { item with active = false };
        items.add(itemId, updatedItem);
      };
    };
  };

  public query func getItem(itemId : Text) : async ?Item {
    items.get(itemId);
  };

  public query func getAllActiveItems() : async [Item] {
    items.values().toArray().filter(func(item) { item.active });
  };

  public query ({ caller }) func getCallerItems() : async [Item] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view their items");
    };
    items.values().toArray().filter(func(item) { item.artistPrincipal == caller });
  };

  public shared ({ caller }) func toggleItemActive(itemId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can toggle item status");
    };

    switch (items.get(itemId)) {
      case (null) { Runtime.trap("Item not found") };
      case (?item) {
        let updatedItem = { item with active = not item.active };
        items.add(itemId, updatedItem);
      };
    };
  };

  public shared ({ caller }) func createOrder(itemId : Text, stripeSessionId : Text) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create orders");
    };

    let newOrder : Order = {
      id = generateUUID(orders.size());
      buyerPrincipal = caller;
      itemId;
      stripeSessionId;
      status = "created";
      createdAt = Time.now();
    };

    orders.add(newOrder.id, newOrder);
    newOrder.id;
  };

  public query ({ caller }) func getOrder(orderId : Text) : async ?Order {
    switch (orders.get(orderId)) {
      case (null) { null };
      case (?order) {
        if (order.buyerPrincipal == caller or AccessControl.isAdmin(accessControlState, caller)) {
          return ?order;
        };

        switch (items.get(order.itemId)) {
          case (null) { null };
          case (?item) {
            if (item.artistPrincipal == caller) {
              ?order;
            } else {
              Runtime.trap("Unauthorized: Can only view your own orders");
            };
          };
        };
      };
    };
  };

  public query ({ caller }) func getCallerOrders() : async [Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view their orders");
    };
    orders.values().toArray().filter(func(order) { order.buyerPrincipal == caller });
  };

  public query ({ caller }) func getCallerItemOrders() : async [Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view orders for their items");
    };

    let callerItemIds = items.values().toArray().filter(
      func(item) { item.artistPrincipal == caller }
    ).map(func(item) { item.id });

    orders.values().toArray().filter(
      func(order) {
        callerItemIds.values().contains(order.itemId);
      }
    );
  };

  public query ({ caller }) func getAllOrders() : async [Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all orders");
    };
    orders.values().toArray();
  };

  public query ({ caller }) func getAllUsers() : async [{ principal : Principal; profile : ?UserProfile; role : UserRole }] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all users");
    };

    profiles.toArray().map<(Principal, UserProfile), { principal : Principal; profile : ?UserProfile; role : UserRole }>(
      func((principal, profile) : (Principal, UserProfile)) {
        {
          principal = principal;
          profile = ?profile;
          role = AccessControl.getUserRole(accessControlState, principal);
        };
      }
    );
  };

  public query ({ caller }) func getStats() : async { userCount : Nat; itemCount : Nat; orderCount : Nat } {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view stats");
    };
    {
      userCount = profiles.size();
      itemCount = items.size();
      orderCount = orders.size();
    };
  };

  var configuration : ?Stripe.StripeConfiguration = null;

  public query func isStripeConfigured() : async Bool {
    configuration != null;
  };

  public shared ({ caller }) func setStripeConfiguration(config : Stripe.StripeConfiguration) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    configuration := ?config;
  };

  func getStripeConfiguration() : Stripe.StripeConfiguration {
    switch (configuration) {
      case (null) { Runtime.trap("Stripe needs to be first configured") };
      case (?value) { value };
    };
  };

  public func getStripeSessionStatus(sessionId : Text) : async Stripe.StripeSessionStatus {
    await Stripe.getSessionStatus(getStripeConfiguration(), sessionId, transform);
  };

  public shared ({ caller }) func createCheckoutSession(items : [Stripe.ShoppingItem], successUrl : Text, cancelUrl : Text) : async Text {
    await Stripe.createCheckoutSession(getStripeConfiguration(), caller, items, successUrl, cancelUrl, transform);
  };

  public query func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };
};
