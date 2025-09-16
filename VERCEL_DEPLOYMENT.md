# Vercel Deployment Guide

## 5. Deploy Next.js Frontend to Vercel

### Method 1: Vercel CLI (Recommended)
```bash
# Install Vercel CLI
npm install -g vercel

# Login to Vercel
vercel login

# Deploy from project root
vercel

# Follow prompts:
# - Set up and deploy? Yes
# - Which scope? Your account
# - Link to existing project? No
# - Project name: ai-cma-mvp
# - Directory: ./
# - Override settings? No
```

### Method 2: GitHub Integration
1. Push code to GitHub repository
2. Go to [vercel.com](https://vercel.com)
3. Click "New Project"
4. Import from GitHub
5. Select your repository
6. Configure project settings:
   - Framework Preset: Next.js
   - Root Directory: ./
   - Build Command: `npm run build`
   - Output Directory: `.next`

### Configure Environment Variables in Vercel
1. Go to Vercel dashboard → Your project
2. Settings → Environment Variables
3. Add these variables:
```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_MAPBOX_TOKEN=pk.your-mapbox-token
```

### Verify Deployment
1. Visit your deployed URL
2. Test address autocomplete
3. Test CMA generation with sample address
4. Check browser console for errors

## Troubleshooting
- **Build fails**: Check package.json dependencies
- **Mapbox not loading**: Verify MAPBOX_TOKEN is set correctly
- **Supabase errors**: Check SUPABASE_URL and ANON_KEY
- **CORS issues**: Ensure Supabase RLS policies allow public access