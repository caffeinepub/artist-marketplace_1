# Artist Marketplace MVP

## Current State
New project - no existing implementation.

## Requested Changes (Diff)

### Add
- **Authentication**: Internet Identity login for all users (artists and buyers)
- **Artist Profiles**: User profiles with artist information and portfolio
- **Item Management**: 
  - Multi-photo upload for items (using blob storage)
  - Manual item descriptions with guided prompts
  - Item categorization: 3D print, ceramic, painting, music, video
  - Pricing configuration
  - Automatic marketplace listing
- **Marketplace**: Browse and purchase items with Stripe integration
- **Admin Dashboard**: Site management interface for authorized admins
- **Terms & Conditions**: Acceptance flow for new users
- **Payment Processing**: Stripe integration for purchases

### Modify
N/A (new project)

### Remove
N/A (new project)

## Implementation Plan

### Backend
1. **User Management**: 
   - Store user profiles with artist information
   - Role-based access control (artist, buyer, admin)
   - Terms acceptance tracking

2. **Item Management**:
   - CRUD operations for marketplace items
   - Image storage references (blob IDs)
   - Category management (3D print, ceramic, painting, music, video)
   - Pricing and availability tracking

3. **Marketplace**:
   - List items by category and artist
   - Search and filter functionality
   - Purchase tracking

4. **Payment Integration**:
   - Stripe payment processing
   - Order management

5. **Admin Functions**:
   - User management
   - Item moderation
   - Site configuration

### Frontend
1. **Authentication Flow**: Internet Identity login/logout
2. **Artist Dashboard**: 
   - Profile management
   - Upload items with multiple photos
   - View sales and analytics
3. **Marketplace**: 
   - Browse items by category
   - Item detail pages
   - Shopping cart and checkout
4. **Admin Dashboard**: User and item management
5. **Terms & Conditions**: Modal/page for new users

## UX Notes
- Simple onboarding: Internet Identity login → Accept terms → Create artist profile
- Guided item upload with prompts for descriptions (quality, dimensions, materials, etc.)
- Clean marketplace browsing with category filters
- Streamlined checkout with Stripe
- Admin interface separate from main marketplace
