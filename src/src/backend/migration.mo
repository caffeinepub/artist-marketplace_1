import Map "mo:core/Map";
import Text "mo:core/Text";
import Principal "mo:core/Principal";
import Stripe "stripe/stripe";
import Storage "blob-storage/Storage";
import Int "mo:core/Int";

module {
  type OldActor = {
    profiles : Map.Map<Principal, OldUserProfile>;
    items : Map.Map<Text, OldItem>;
    orders : Map.Map<Text, OldOrder>;
    configuration : ?Stripe.StripeConfiguration;
  };

  type NewActor = {
    profiles : Map.Map<Principal, OldUserProfile>;
    items : Map.Map<Text, OldItem>;
    orders : Map.Map<Text, OldOrder>;
    userConfigs : Map.Map<Principal, NewUserConfig>;
  };

  type OldUserProfile = {
    displayName : Text;
    bio : Text;
    artistStatement : Text;
    profilePhotoUrl : ?Storage.ExternalBlob;
    termsAccepted : Bool;
  };

  type OldItem = {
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

  type OldOrder = {
    id : Text;
    buyerPrincipal : Principal;
    itemId : Text;
    stripeSessionId : Text;
    status : Text;
    createdAt : Int;
  };

  type NewUserConfig = {
    stripeConfig : Stripe.StripeConfiguration;
    hasAcceptedTerms : Bool;
  };

  public func run(old : OldActor) : NewActor {
    let userConfigs = Map.empty<Principal, NewUserConfig>();
    { old with userConfigs };
  };
};
