# Style Builder Pro

The upgraded alternative to Style Builder, on the `style-builder-pro` branch.
It installs beside the regular app: its own name (**Style Builder Pro**), its own
Android app id (`com.rafin86.stylebuilder.pro`), a gold PRO badge on the icon, and
its own releases (tags start with `pro-v`). The `preview`, `apk` and `main`
branches are untouched.

Same base: React Native with Expo, the catwalk opening and Bizz's four level-up
celebrations. There is no drawn figure: each video stops on its last frame, which
stays as the background (softened and darkened so text reads clearly) while the
screen's options fade in. The background is always the last video he saw: the
opening catwalk until level one is done, then Foundation, then Range once he
picks a style. (Matches the regular app's preview branch.) Added on top:

| Feature | Where | Works now | Needs to go live |
|---|---|---|---|
| Colour studio: pick a colour for each piece and see the outfit's colours head to toe | Home > Pro > Colour studio | Yes | Nothing |
| Your colours from a selfie, with the front camera | Onboarding, and Home > Pro > Style lab | Camera yes, reading is a sample | AI service (below) |
| Photograph single pieces; each photo goes in your garment library | Closet > Photograph single pieces | Yes; you pick which staple it is | AI service names the piece and colour for you |
| Garment library: your photos show in place of colour tiles | Home > Pro > Your garment library | Yes, on the phone | Supabase for backup and the shared library |
| Offer a photo to the shared library (reviewed before anyone sees it) | Garment library | Marked on the phone | Supabase |
| Rate my outfit from a photo | Style lab | Sample answer | AI service |
| Read a clothing tag | Style lab | Sample answer | AI service |
| "Use these colours" re-colours the whole app with the palette | Style lab | Yes (sample palette) | Real palette needs the AI service |
| Account with email code sign-in, progress saved to the cloud | Home > Pro > Your account | Saves on the phone | Supabase (below) |

Everything works with no accounts: the app saves on the phone and the AI tools give
marked sample answers. Once the two services are connected, the same screens switch
to the real thing with no code change.

## Code map

- `src/services/config.ts`: reads the two Supabase values at build time. No value means offline mode.
- `src/services/account.ts`: `AccountService` with a phone version and a Supabase version.
- `src/services/vision.ts`: `VisionService` with a sample version and an AI version.
- `src/state/sync.ts`: saves progress two seconds after each change; restores your saved copy after sign-in.
- `src/components/Backdrop.tsx`, `src/logic/backdrops.ts`, `src/state/backdrop.ts`: the video stills behind every screen and the hand-over when a video ends.
- `src/services/camera.ts`: taking or picking a photo, with plain messages when camera access is off.
- `src/logic/library.ts`: garment library rules: allowed licences, credit, which photo shows for a staple, review before sharing.
- `src/services/library.ts`: `LibraryService`, phone version and Supabase version.
- `src/app/studio.tsx`, `src/app/lab.tsx`, `src/app/account.tsx`, `src/app/garments.tsx`: the new screens.
- `supabase/schema.sql`: the progress table, with row level security so each person sees only their own row.
- `supabase/garments.sql`: the garment library table and its two storage buckets.
- `supabase/functions/style-vision/index.ts`: the server function that calls the AI. The AI key lives only there.

## Connecting Supabase (accounts and cloud saving)

These steps are yours, because the account is in your name. Supabase has a free plan.

1. Make a project at supabase.com.
2. SQL Editor > New query > paste `supabase/schema.sql` > Run. Then the same for `supabase/garments.sql`.
3. Authentication > Emails > Magic Link template: add `{{ .Token }}` so the email shows the six-digit code.
4. Project Settings > API: copy the Project URL and the anon (public) key.
5. On expo.dev, project `style-builder` > Environment variables, environment **preview**:
   `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`.
   Never put them in the repo; this repo is public.
6. The next Pro build picks them up.

## Connecting the AI service (photo tools)

1. Make an account at console.anthropic.com, add credit, and create an API key.
   At current prices one photo check costs roughly two cents.
2. In Supabase: Edge Functions > Deploy a new function named `style-vision`, pasting
   `supabase/functions/style-vision/index.ts`.
3. Edge Functions > Secrets: add `ANTHROPIC_API_KEY` with your key.
4. Supabase (steps above) must be connected too: only signed-in people can call the function.

## The garment library

The goal: real photos of real clothes everywhere the app used to show drawn shapes.
Every photo records where it came from and its licence, and the app refuses one whose
licence isn't on this list: own photo, public domain, CC0, CC BY, CC BY-SA, retailer feed.

Where photos come from:

1. **Your own camera** (works now). Closet > Photograph single pieces. Each photo stays private
   unless you offer it to the shared library. A photo that shows a person never can be shared.
2. **The shared library** (needs Supabase). Photos people offered, after review, plus catalogue
   photos. Review is manual for now: in the Supabase dashboard, check the photo shows only the
   garment, copy it into the public `library` bucket, put that address in `public_url` and set
   `status` to `approved`.
3. **Retailer product feeds** (later, your accounts). Affiliate networks license product photos for
   display and may pay a commission when someone buys. Each needs its own sign-up and terms.
4. **Example images** (in the app now). One AI-generated image per level one staple, made in Figma
   for the app, so nothing shows as a plain colour tile. Each is labelled "Example image, not a real
   product", and his own photo replaces it as soon as he takes one. Listed in `src/logic/starter.ts`.
5. **Free-licence photos** (any time). Public-domain or Creative Commons photos, for
   example from Wikimedia Commons, each added with its source address and any credit its licence asks for.

Scraping store sites for photos is left out on purpose: store photos are copyrighted and most
sites' terms forbid copying them.

## The figure

The drawn figure is gone from every screen, at Daniel's request (Dec 10): the videos carry the
look and real garment photos carry the clothes. A Rive figure is held out too. If one is wanted
later, it needs drawing and rigging in the Rive editor, with one colour property per piece.
