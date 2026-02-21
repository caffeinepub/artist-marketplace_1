# Artist Marketplace

## Current State

The marketplace currently requires all users to create an artist profile immediately after accepting terms via a mandatory ProfileSetupModal. This means:
- Upon login and terms acceptance, users see ProfileSetupModal blocking access
- All users become artists by default
- There's no distinction between buyers and artists
- Artist profile fields: displayName, bio, artistStatement, profilePhotoUrl
- Artist dashboard accessed via /dashboard route
- Items can be created through artist dashboard
- Stripe configuration is admin-only, shown as StripeSetupModal

## Requested Changes (Diff)

### Add
- New "Settings" page accessible from header navigation
- Option to create artist profile from settings page
- Conditional UI that shows "Become an Artist" prompt for users without profiles
- Stripe payment configuration section in artist settings (after profile is created)
- Navigation to /settings route

### Modify
- Remove ProfileSetupModal from showing automatically after terms acceptance
- Header: Add "Settings" link in navigation (authenticated users only)
- Artist Dashboard: Show "Create Artist Profile" prompt if user has no profile
- App.tsx: Remove automatic ProfileSetupModal trigger
- App.tsx: Remove automatic StripeSetupModal trigger
- Move artist profile creation into Settings page
- Move Stripe configuration into Settings page (for artists who want to sell)
- Only allow item posting if user has created artist profile
- Only show Stripe config if user has created artist profile

### Remove
- Automatic ProfileSetupModal display after terms acceptance
- Automatic StripeSetupModal display for admins

## Implementation Plan

### Backend
No backend changes required. Existing APIs support optional profile creation:
- `getCallerUserProfile()` already returns null if no profile
- `saveCallerUserProfile()` creates or updates profile
- `isStripeConfigured()` and `setStripeConfiguration()` already exist

### Frontend
1. Create new Settings page (`/settings`) with tabs:
   - Profile tab: Show artist profile creation form or edit form
   - Payments tab: Show Stripe configuration (only if profile exists)
2. Add Settings route in App.tsx router
3. Update Header: Add Settings link for authenticated users
4. Remove ProfileSetupModal and StripeSetupModal from App.tsx auto-display
5. Update ArtistDashboard: Show "Create Artist Profile" prompt if no profile exists
6. Keep existing ProfileEdit component, reuse in Settings page
7. Move StripeSetupModal content into Settings page

## UX Notes

- Users log in and accept terms without being forced to create artist profile
- Buyers can browse and purchase without creating artist profile
- Artists opt-in by visiting Settings and creating profile
- Only users with artist profiles can post items
- Only users with artist profiles can configure Stripe payments
- Header shows "Settings" for all authenticated users
- Dashboard shows artist creation prompt for users without profiles
