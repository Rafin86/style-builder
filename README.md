> **This is the `style-builder-pro` branch: Style Builder Pro, the upgraded alternative.** What's new and how to connect its online services: [PRO.md](PRO.md).

# Style Builder

> "Your clothes are making an introduction before you even say a word."

Style Builder helps a man build a small, well-chosen wardrobe one level at a time. It reads the
colours that suit you, takes your measurements, and works out which pieces you are missing.
It only suggests what fits your budget, and an avatar of you fills in, piece by piece, as you
go.

This branch is the **practice test version**. You walk through the whole experience on example
data. Shopping, store search, location alerts and the colour and measurement photos are not live
yet. Anything marked **Practice** in the app is example data.

## Download

- **Android:** get the latest APK from
  [Releases](https://github.com/Rafin86/style-builder/releases/latest). Open it on the phone and
  allow installs from unknown sources when Android asks.
- **Expo Go (Android or iPhone):** check out the `preview` branch, run `npm install` and
  `npx expo start`, then scan the QR code with Expo Go.

## Branches

| Branch    | What it holds                                                                        |
| --------- | ------------------------------------------------------------------------------------ |
| `main`    | Bespoke Measure, the earlier measurement tool. Left as it was.                       |
| `preview` | Style Builder practice version, runs in Expo Go.                                     |
| `apk`     | `preview` plus the GitHub Actions workflow that builds the APK and posts a release.  |

The APK workflow needs an Expo access token saved as an Actions secret named `EXPO_TOKEN`
(repo Settings > Secrets and variables > Actions > New repository secret).

## What the practice version does

1. **Colour reading:** the app starts in black and white. Take the white-paper photo (example
   photo here) and the app washes into your palette, including "your white".
2. **Measurements:** front and side photos (example numbers here).
3. **Budget:** pick what you would spend on one piece and in a month. Pieces over that are never
   suggested. A bank link, possibly through Plaid, is planned for later.
4. **Closet:** film your closet, snap one piece, or tick what you own (example results here).
5. **Level one, the foundation:** 15 staples, grouped into tops, bottoms, jackets, shoes and
   extras. Tap a missing piece to see example products in your budget, try them on the avatar,
   and mark one as yours. He does a small move each time a piece goes solid.
6. **Four outfits:** Kevin Samuels' four basic outfits (casual, dressy casual, professional,
   going out) fill in as you collect their pieces.
7. **Nearby-store alert:** a practice notification for a missing piece in stock and in budget.
8. **Level two:** a photo shoot, a few this-or-that questions, then three style templates. Pick
   one and he walks off and back in dressed in that style.
9. **Affirmations:** one each day on the home screen, and a bigger one when you finish a level.

## Where the pieces and styles come from

The app's lists are summaries in our own words, drawn from these people's public videos and
writing. Credit to them; none of their content is copied into the app.

- **Level one staples:** Courtney Ryan, combined from "15 Men's Wardrobe Essentials",
  "How To Build The Perfect Wardrobe With Less" and "How To Look More Put Together &
  Expensive". Each piece in the app says which source names it.
- **Level one rules and the four outfits:** Kevin Samuels, "4 Must Have Outfits" and
  "5 Shoes Any Man Should Own" (menswear advice only).
- **Level two templates:**
  - Grown-Man Casual, from Courtney Ryan
  - Fitted Modern, from Brock McGoff of The Modest Man
  - Image Is Power, from Kevin Samuels
  - Parisian Tailored, from Hugo Jacomet of Sartorial Talks
  - Sartorialist Mix (advanced), from Scott Schuman of The Sartorialist

## Planned features

- Real colour and measurement reading from photos
- Product search with retailer feeds, filtered by budget, size and colour
- Deal and nearby-store alerts as push notifications
- Seasonal and occasion ranking, working back from an event date to allow for tailoring
- Optional bank link to set the budget from real numbers
- Level two shopping and more levels after it

## Development

```bash
npm install
npx expo start      # run in Expo Go
npm test            # logic tests
npm run typecheck
npm run lint
```

Built with Expo SDK 58, Expo Router, Zustand and react-native-svg.
