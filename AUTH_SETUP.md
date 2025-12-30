# Supabase Auth Integration - Setup Guide

## Overview

The application now includes complete Supabase authentication integration. Users must sign in to access the Prompt Builder features.

## How It Works

### 1. **Authentication Context** (`contexts/AuthContext.tsx`)
- Provides global authentication state via React Context
- Manages user session and authentication status
- Exposes `signIn`, `signUp`, `signOut`, and `getAccessToken` functions
- Automatically listens for auth state changes

### 2. **Auth Form Component** (`components/AuthForm.tsx`)
- Sign in/Sign up form with email and password
- Toggles between sign in and sign up modes
- Handles errors and success messages
- Validates password length (minimum 6 characters)

### 3. **Protected Routes**
- `/prompts` page requires authentication
- Shows `AuthForm` if user is not authenticated
- Shows prompt builder UI if user is authenticated
- Displays user email and sign out button when authenticated

### 4. **Token Management**
- Access tokens are automatically retrieved from Supabase session
- Tokens are passed to API routes via `Authorization: Bearer <token>` header
- Tokens are refreshed automatically by Supabase client

---

## Setup Instructions

### 1. **Enable Supabase Auth**

In your Supabase project dashboard:

1. Go to **Authentication** → **Providers**
2. Enable **Email** provider (should be enabled by default)
3. Configure email templates if needed
4. Set up email confirmation (optional, but recommended)

### 2. **Configure Email Settings** (Optional)

If you want email confirmation:

1. Go to **Authentication** → **Email Templates**
2. Customize the confirmation email template
3. Go to **Authentication** → **Settings**
4. Enable "Enable email confirmations" if desired

**For development/testing:**
- You can disable email confirmation temporarily
- Set "Email confirmation" to "Disabled" in Settings

### 3. **Test Authentication**

1. Start your development server:
   ```bash
   npm run dev
   ```

2. Navigate to `/prompts`

3. You should see the sign in form

4. **Sign Up:**
   - Click "Don't have an account? Sign up"
   - Enter email and password (min 6 characters)
   - Click "Sign Up"
   - If email confirmation is enabled, check your email
   - If disabled, you'll be signed in immediately

5. **Sign In:**
   - Enter your email and password
   - Click "Sign In"
   - You should see the prompt builder interface

---

## Code Flow

### Authentication Flow:
```
User visits /prompts
    ↓
AuthProvider checks session
    ↓
If no session → Show AuthForm
    ↓
User signs in/up
    ↓
Supabase creates session
    ↓
AuthProvider updates state
    ↓
Token available via getAccessToken()
    ↓
API requests include Authorization header
```

### API Request Flow:
```
Component calls fetch('/api/prompts', ...)
    ↓
Includes Authorization: Bearer <token>
    ↓
API route calls getAuthenticatedUserId(req)
    ↓
Extracts token from Authorization header
    ↓
Verifies token with Supabase
    ↓
Returns user_id or null
    ↓
If authenticated → Process request
If not → Return 401 Unauthorized
```

---

## Environment Variables Required

Make sure these are set in `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
GEMINI_API_KEY=your-gemini-api-key
```

---

## API Endpoints and Authentication

All prompt API endpoints require authentication:

- `GET /api/prompts` - Returns user's prompts only (via RLS)
- `POST /api/prompts` - Creates prompt for authenticated user
- `GET /api/prompts/[id]` - Returns prompt if owned by user
- `PUT /api/prompts/[id]` - Updates prompt if owned by user
- `DELETE /api/prompts/[id]` - Deletes prompt if owned by user
- `POST /api/prompts/execute` - Executes prompt (requires auth + GEMINI_API_KEY)

---

## Security Features

✅ **Row Level Security (RLS)**: Database policies ensure users only see their own prompts

✅ **Token-Based Auth**: All API requests require valid Supabase JWT token

✅ **Server-Side Validation**: API routes verify tokens server-side

✅ **Automatic Token Refresh**: Supabase client handles token refresh automatically

✅ **Secure Token Storage**: Tokens stored in memory (client-side) and session storage (Supabase)

---

## Troubleshooting

### "Unauthorized" errors
- Check that you're signed in
- Verify your Supabase URL and keys are correct
- Check browser console for auth errors
- Ensure RLS policies are enabled in Supabase

### Sign up not working
- Check email confirmation settings in Supabase
- If confirmation is required, check your email inbox
- Check Supabase logs for errors
- Verify password meets minimum requirements (6 characters)

### Token not being sent
- Verify `useAuth()` hook is being used correctly
- Check that `getAccessToken()` returns a valid token
- Ensure components are wrapped in `<AuthProvider>`

### RLS policies not working
- Verify policies are created in Supabase
- Check that `auth.uid() = user_id` condition is correct
- Test policies in Supabase SQL editor

---

## Testing Authentication Locally

1. **Create a test user:**
   ```
   Email: test@example.com
   Password: test123456
   ```

2. **Verify sign up works**

3. **Verify sign out works**

4. **Verify prompts are isolated per user:**
   - Create a prompt while signed in as user A
   - Sign out and sign in as user B
   - User B should not see user A's prompts

---

## Next Steps

- [ ] Add password reset functionality
- [ ] Add social login (Google, GitHub, etc.)
- [ ] Add user profile management
- [ ] Add email verification flow
- [ ] Add session timeout handling
- [ ] Add "Remember me" functionality

