# Environment Variables Setup

## 2. Environment Variables Configuration

### Get Supabase Credentials
1. Go to your Supabase project dashboard
2. Click "Settings" → "API"
3. Copy the following:
   - Project URL (SUPABASE_URL)
   - Anon public key (SUPABASE_ANON_KEY)
   - Service role key (SUPABASE_SERVICE_ROLE_KEY) - for Edge Functions

### Get Mapbox Token
1. Go to [mapbox.com](https://mapbox.com)
2. Create account or sign in
3. Go to "Account" → "Access tokens"
4. Create new token with these scopes:
   - `styles:read`
   - `fonts:read`
   - `datasets:read`
   - `geocoding`
5. Copy the token (MAPBOX_TOKEN)

### Local Development (.env.local)
```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Mapbox
NEXT_PUBLIC_MAPBOX_TOKEN=pk.your-mapbox-token

# Environment
NODE_ENV=development
```

### Production Environment (Vercel)
Set the same variables in Vercel dashboard:
1. Go to your Vercel project
2. Settings → Environment Variables
3. Add each variable above (without NEXT_PUBLIC_ prefix for server-only vars)

## 3. Deploy Edge Functions

### Install Supabase CLI
```bash
npm install -g supabase
```

### Login to Supabase
```bash
supabase login
```