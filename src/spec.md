# Artist Marketplace

## Current State

The artist marketplace currently allows users to:
- Log in with Internet Identity
- Accept terms of service
- Browse marketplace items
- Purchase items via Stripe checkout
- Optionally create an artist profile in Settings to list items and configure Stripe

Artist profile creation and Stripe configuration are separate, optional steps that happen after login and terms acceptance.

## Requested Changes (Diff)

### Add
- Stripe setup requirement before full registration
- Onboarding flow: users must configure Stripe immediately after Internet Identity login and terms acceptance
- Backend validation to prevent users without Stripe configuration from accessing marketplace features
- UI state to guide new users through mandatory Stripe setup

### Modify
- Registration flow: login → terms → **Stripe setup (mandatory)** → marketplace access
- Settings page: Stripe configuration remains accessible for updates, but initial setup happens during onboarding
- User profile creation: still happens in Settings, but only accessible after Stripe is configured

### Remove
- Ability to browse or interact with marketplace before Stripe is configured

## Implementation Plan

1. **Backend**: Add `hasStripeConfiguration()` check that validates whether the current user has configured their Stripe account. Update authorization logic to gate marketplace access behind Stripe configuration.

2. **Frontend**: Add `StripeOnboardingModal` component that appears after terms are accepted. Users cannot dismiss it until they complete Stripe setup. Update `App.tsx` to show this modal when `isStripeConfigured() === false`.

3. **Settings**: Keep existing Stripe configuration UI in Settings for users who want to update their configuration later.

4. **Navigation**: Prevent access to marketplace, dashboard, orders, and item pages until Stripe is configured.

## UX Notes

- Users see: login → terms modal → **Stripe setup modal (new, mandatory)** → marketplace access
- The Stripe modal explains why configuration is required and provides a form identical to the one in Settings
- Once configured, users can proceed to Settings to create their artist profile and start listing items
- Buyers and artists both must configure Stripe before accessing the platform
