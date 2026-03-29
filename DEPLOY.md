# Deploying the ACT Leads PWA

The application is built using Vite and React, making it perfect for static hosting platforms.

## Prerequisites
1. A Supabase project with the schema and policies applied (via `supabase/setup.sql`).
2. Add your Supabase credentials to `.env.local`:
   ```env
   VITE_SUPABASE_URL=your-project-url
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```
3. A hosting platform like Vercel, Netlify, or unified Firebase Hosting.

## Vercel Deployment

Vercel is highly recommended for Vite applications.

1. **Install Vercel CLI (Optional)**
   ```bash
   npm i -g vercel
   vercel
   ```
   Or connect your GitHub repository directly to Vercel via the web interface.

2. **Environment Variables**
   Make sure to configure the Environment Variables in your project dashboard on Vercel:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

3. **Build Command & Output**
   Vercel will auto-detect Vite. If not:
   - Build Command: `npm run build`
   - Output Directory: `dist`

## PWA Optimization
- Make sure to add real 192x192 and 512x512 icons to the `public/` directory and name them `pwa-192x192.png` and `pwa-512x512.png`.
- The PWA will automatically cache static assets for offline usage. If a user starts the app without internet connection, the shell will still load.

## Admin Access
Currently, any authenticated user whose email ends with `@act.com.br` has administrative access and will be redirected to the Admin Dashboard upon login. Any other user is treated as a salesperson (vendedor).
