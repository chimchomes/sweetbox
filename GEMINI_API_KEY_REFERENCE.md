# GEMINI_API_KEY Reference Guide

## Where the Key is Referenced

### 1. **Server-Side API Route** (Primary Usage)
**File:** `sweetbox/app/api/prompts/execute/route.ts`

**Line 67:**
```typescript
const geminiApiKey = process.env.GEMINI_API_KEY
```

**Line 68-70:** Error check if key is missing
```typescript
if (!geminiApiKey) {
  return errorResponse('Gemini API key not configured', 500)
}
```

**Line 76:** Used in Gemini API URL
```typescript
const geminiApiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${geminiApiKey}`
```

This is the **ONLY place** where `GEMINI_API_KEY` is actually used in the code. It's accessed server-side only, which is secure.

---

## Environment Variable Setup

### Development (.env.local)

Create a `.env.local` file in the `sweetbox/` directory:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
GEMINI_API_KEY=your-gemini-api-key-here
```

### Production (Vercel)

1. Go to your Vercel project dashboard
2. Navigate to **Settings** → **Environment Variables**
3. Add the following variable:
   - **Name:** `GEMINI_API_KEY`
   - **Value:** Your Gemini API key
   - **Environment:** Production, Preview, Development (as needed)
   - **Sensitive:** ✓ (keep this checked - Vercel will hide it from logs)

---

## How to Get a Gemini API Key

1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click **"Create API Key"** or **"Get API Key"**
4. Copy the generated key
5. Add it to your environment variables (see above)

---

## Security Notes

✅ **Safe:**
- Key is only accessed server-side via `process.env.GEMINI_API_KEY`
- Never exposed to client-side code
- Used only in API route handlers (server-side)

❌ **Never:**
- Do NOT add `NEXT_PUBLIC_` prefix (would expose it to browser)
- Do NOT hardcode in client components
- Do NOT commit to version control (add to `.gitignore`)

---

## Testing the Key

After setting up the key:

1. **Restart your development server:**
   ```bash
   npm run dev
   ```
   (Environment variables are loaded at startup)

2. **Create a test prompt** in the app

3. **Execute it** - if the key is configured correctly, you'll get a response from Gemini API

4. **Check for errors:**
   - If you see "Gemini API key not configured" → Key is missing or server wasn't restarted
   - If you see "Gemini API error: 401" → Invalid API key
   - If you see "Gemini API error: 429" → Rate limit exceeded

---

## Verification Checklist

- [ ] Created `.env.local` in `sweetbox/` directory
- [ ] Added `GEMINI_API_KEY=your-key-here` to `.env.local`
- [ ] Added `.env.local` to `.gitignore` (if not already there)
- [ ] Restarted development server (`npm run dev`)
- [ ] Added key to Vercel environment variables (for production)
- [ ] Tested prompt execution successfully

---

## Troubleshooting

### "Gemini API key not configured"
- Check that `.env.local` exists in the `sweetbox/` directory
- Verify the variable name is exactly `GEMINI_API_KEY` (case-sensitive)
- Restart your development server
- For production, verify the key is set in Vercel

### "Gemini API error: 401 Unauthorized"
- Your API key is invalid or expired
- Generate a new key from Google AI Studio
- Update your environment variables

### Key works locally but not in production
- Ensure the key is added to Vercel environment variables
- Check that you've redeployed after adding the variable
- Verify the variable name matches exactly (no typos)

---

## Code Flow

```
User clicks "Execute with Gemini API"
    ↓
Frontend: PromptExecutor component
    ↓
POST /api/prompts/execute
    ↓
Backend: route.ts reads process.env.GEMINI_API_KEY
    ↓
Backend: Calls Gemini API with key
    ↓
Backend: Returns response to frontend
```

The key **never leaves the server** - it's only used in the API route handler.

