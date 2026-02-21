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
import Migration "migration";

(with migration = Migration.run)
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

  type UserConfig = {
    stripeConfig : Stripe.StripeConfiguration;
    hasAcceptedTerms : Bool;
  };

  let profiles = Map.empty<Principal, UserProfile>();
  let items = Map.empty<Text, Item>();
  let orders = Map.empty<Text, Order>();
  let userConfigs = Map.empty<Principal, UserConfig>();

  func generateUUID(counter : Nat) : Text {
    Time.now().toText() # "_" # counter.toText() # "_" # (counter * 37).toText();
  };

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    switch (profiles.get(caller)) {
      case (null) { null };
      case (?profile) { ?profile };
    };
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
    switch (userConfigs.get(caller)) {
      case (null) {
        userConfigs.add(caller, {
          stripeConfig = {
            secretKey = "";
            allowedCountries = [];
          };
          hasAcceptedTerms = true;
        });
      };
      case (?config) {
        userConfigs.add(caller, {
          stripeConfig = config.stripeConfig;
          hasAcceptedTerms = true;
        });
      };
    };
  };

  public query ({ caller }) func hasAcceptedTerms() : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      return false;
    };
    switch (userConfigs.get(caller)) {
      case (null) { false };
      case (?config) { config.hasAcceptedTerms };
    };
  };

  public query ({ caller }) func isStripeConfigured() : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      return false;
    };
    switch (userConfigs.get(caller)) {
      case (null) { false };
      case (?config) { config.stripeConfig.secretKey != "" };
    };
  };

  public shared ({ caller }) func setStripeConfiguration(config : Stripe.StripeConfiguration) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can configure Stripe");
    };
    switch (userConfigs.get(caller)) {
      case (null) {
        userConfigs.add(caller, {
          stripeConfig = config;
          hasAcceptedTerms = false;
        });
      };
      case (?existingConfig) {
        userConfigs.add(caller, {
          stripeConfig = config;
          hasAcceptedTerms = existingConfig.hasAcceptedTerms;
        });
      };
    };
  };

  func getCallerStripeConfig(caller : Principal) : Stripe.StripeConfiguration {
    switch (userConfigs.get(caller)) {
      case (null) { Runtime.trap("User config not found") };
      case (?config) {
        if (config.stripeConfig.secretKey == "") {
          Runtime.trap("Stripe needs to be first configured");
        };
        config.stripeConfig;
      };
    };
  };

  func checkArtistPermission(caller : Principal, artistPrincipal : Principal) {
    if (not AccessControl.isAdmin(accessControlState, caller) and caller != artistPrincipal) {
      Runtime.trap("Only artist or admin can perform this action");
    };
  };

  func checkUserTermsAndStripe(caller : Principal) {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };
    switch (userConfigs.get(caller)) {
      case (null) { Runtime.trap("User config not found") };
      case (?config) {
        if (not config.hasAcceptedTerms) {
          Runtime.trap("User has not accepted terms");
        };
        if (config.stripeConfig.secretKey == "") {
          Runtime.trap("Stripe needs to be first configured");
        };
      };
    };
  };

  public shared ({ caller }) func createItem(title : Text, description : Text, category : Text, priceInCents : Nat, imageUrls : [Storage.ExternalBlob]) : async Text {
    checkUserTermsAndStripe(caller);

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
    checkUserTermsAndStripe(caller);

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
        checkUserTermsAndStripe(caller);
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
    checkUserTermsAndStripe(caller);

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
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view orders");
    };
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
      Runtime.trap("Unauthorized: Only users can view their item orders");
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

  public shared ({ caller }) func getStripeSessionStatus(sessionId : Text) : async Stripe.StripeSessionStatus {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can check session status");
    };
    let stripeConfig = getCallerStripeConfig(caller);
    await Stripe.getSessionStatus(stripeConfig, sessionId, transform);
  };

  public shared ({ caller }) func createCheckoutSession(items : [Stripe.ShoppingItem], successUrl : Text, cancelUrl : Text) : async Text {
    checkUserTermsAndStripe(caller);
    let stripeConfig = getCallerStripeConfig(caller);
    await Stripe.createCheckoutSession(stripeConfig, caller, items, successUrl, cancelUrl, transform);
  };

  public query func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };
};
