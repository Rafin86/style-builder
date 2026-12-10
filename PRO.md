# Style Builder Pro

The upgraded alternative to Style Builder, on the `style-builder-pro` branch.
It installs beside the regular app: its own name (**Style Builder Pro**), its own
Android app id (`com.rafin86.stylebuilder.pro`), a gold PRO badge on the icon, and
its own releases (tags start with `pro-v`). The `preview`, `apk` and `main`
branches are untouched.

Same base: React Native with Expo, the catwalk opening and Bizz's four level-up
celebrations. Added on top:

| Feature | Where | Works now | Needs to go live |
|---|---|---|---|
| Colour studio: pick a colour for each piece and see it on him straight away | Home > Pro > Colour studio | Yes | Nothing |
| Your colours from a selfie | Home > Pro > Style lab | Sample answer | AI service (below) |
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
- `src/components/Figure.tsx`: the dressable figure behind one interface (SVG today, Rive later).
- `src/app/studio.tsx`, `src/app/lab.tsx`, `src/app/account.tsx`: the three new screens.
- `supabase/schema.sql`: the one table, with row level security so each person sees only their own row.
- `supabase/functions/style-vision/index.ts`: the server function that calls the AI. The AI key lives only there.

## Connecting Supabase (accounts and cloud saving)

These steps are yours, because the account is in your name. Supabase has a free plan.

1. Make a project at supabase.com.
2. SQL Editor > New query > paste `supabase/schema.sql` > Run.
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

## Moving the figure to Rive

Not done yet, and here is why. There is no free, ready-made Rive man in a suit with
separate recolourable pieces; the community and marketplace files are character
creators in other styles. A Rive figure has to be drawn and rigged in the Rive editor
(a visual tool), which can't be done from code.

What the file needs, so it drops into `Figure.tsx` with no screen changes:

- One artboard, `Figure`, the same slim suited silhouette as now.
- Separate shapes for shirt, trousers, jacket, shoes, belt and watch.
- A view model with one colour property per piece (`tee`, `bottom`, `jacket`, `shoes`, `belt`, `watch`) and a visible/hidden switch for each.
- A state machine `Main` with triggers `walkIn`, `walkOff`, `pose`, `shine`, `collar`, `pockets`.

Ways to get it: draw it yourself in Rive, ask Bizz for a layered SVG to import, or hire a Rive animator.
Check Rive's current plan terms for exporting files for an app before paying anything.
Until then the SVG figure already re-colours every piece live, which the colour studio uses.
