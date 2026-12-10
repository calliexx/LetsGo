# LetsGo

LetsGo turns a collection of places into an outing plan. The default demo uses fictional venues, illustrative Singapore coordinates, and generated photographs. All demo features run locally in the browser without Google, Gemini, or Supabase requests. Demo changes and custom outings last for the current page session.

## Run locally

Use Node 22 or newer.

```sh
npm ci
npm run dev -- --port 3000
npm test
npm run build
```

## Enable live saves

1. In the LetsGo Supabase project, enable **Anonymous Sign-Ins** under **Authentication → Sign In / Providers**.
2. Apply the two SQL files in `supabase/migrations/` in order via the Supabase SQL Editor, or link the project with the Supabase CLI and run `supabase db push`.
3. Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` from the project's Connect dialog. Keep `.env.local` out of git.
4. Restart Vite and choose **Try live**. The app creates an anonymous Supabase Auth session on entry. Each user can access only their own saved places. Clearing browser data can remove access to that anonymous collection.

With live mode active, save a place, reload while still in live mode, and check that the place is there. Open a separate private window, enter live mode, and verify that its collection starts empty.

## Optional Gemini import

Start with manual entry. To turn on TikTok and caption lookup, choose a verified free-tier Gemini model with URL Context support. Set `GEMINI_API_KEY` and `GEMINI_MODEL` in the Supabase project Edge Function secrets and deploy `import-place` using this repository’s Supabase CLI configuration. The Edge Function checks the user’s Supabase access token before requesting Gemini and reserves quota through a service-only database function. Set `VITE_ENABLE_GEMINI_IMPORT=true` and rebuild after deploying the function. Keep the Gemini key and service-role key server-side.

Full links can return an unavailable result when the post cannot be retrieved. Paste a caption or enter the venue manually and keep its original link. Every suggestion requires confirmation before it can be saved.

## Deploy on Vercel

Push this project to the hackathon’s public GitHub repository. Import it in Vercel using the **Vite** preset, set the build command to `npm run build` and output directory to `dist`. Add the same browser-safe Supabase variables to Vercel and redeploy. Leave Gemini disabled unless the deployed function has been verified. The hash URLs support reloads on static hosting. Before submitting, check the production URL in a private browser window and verify live save, reload, and delete.

## Outing planner

The demo’s Weekend kakis outing illustrates shared saves. Custom outings use your selected saved places and MRT starting points for people you add in the browser. Distances are straight-line kilometres. The map is an original schematic. Cross-device group invitations, Google Maps, and route times are outside this build.
