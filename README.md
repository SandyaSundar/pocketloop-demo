# PocketLoop

React + TanStack Start, Supabase (database + Google sign-in). Needs Node 22.12+.

## 1. Supabase (free)
1. Create a project at supabase.com.
2. SQL Editor > paste all of `supabase/setup.sql` > Run (once, on the empty project).
3. Authentication > Sign In / Providers > Google: enable it, and copy the "Callback URL" shown.

## 2. Google Cloud
1. console.cloud.google.com > APIs & Services > OAuth consent screen: set it up (External), then **Publish**.
2. Credentials > Create OAuth client ID > Web application.
   - Authorized JavaScript origins: `http://localhost:5173`, `http://localhost:8080`, `https://YOUR-APP.onrender.com`
   - Authorized redirect URI: the Supabase callback URL from step 1.3
3. Paste the Client ID and Secret into Supabase's Google provider and save.

## 3. Supabase redirect URLs
Authentication > URL Configuration:
- Site URL: `https://YOUR-APP.onrender.com`
- Redirect URLs: `https://YOUR-APP.onrender.com/**`, `http://localhost:5173/**`, `http://localhost:8080/**`

## 4. Run locally
    cp .env.example .env    # fill in your Supabase values
    npm install
    npm run dev             # open the URL it prints
The first run downloads the images into `public/__l5e/`. Commit that folder, so Render does not
depend on Lovable.

## 5. Render
Push to GitHub. In your existing Render service (keeps the same URL) > Settings:
- Type must be **Web Service**, runtime Node. A Static Site cannot run this app.
- Build command: `npm install --include=dev && npm run build`
- Start command: `npm start`

In Environment, add every variable from `.env.example`, plus `NODE_VERSION=22.22.0`.
Then Manual Deploy > Clear build cache & deploy. (`render.yaml` is only for creating a new service.)

## Notes
- Old Lovable accounts and data do not carry over.
- The chat assistant needs `LOVABLE_API_KEY` and `SUPABASE_SERVICE_ROLE_KEY`; the rest works without them.
- Images missing? Check the build log for the image warning. The Lovable preview link must be
  public while downloading, or set `ASSET_ORIGIN` to your published Lovable URL.
