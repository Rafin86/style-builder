# Style Builder v1 (tutorial test version)

A fresh build of Style Builder from the signed-off requirements brief (Dec 12 2026), Android only.
It is not built on the earlier Style Builder test code, and it installs beside the other Style Builder apps
(package `com.rafin86.stylebuilder.v1`).

What's real and what's a placeholder in this test version:

- The colour photo is taken, but the palette shown is a sample ("Soft Autumn"); reading colours from the photo comes later.
- Measurements from the camera are sample numbers to check and correct; typing your own works fully.
- The Shop swipe game uses made-up items with example images, not real products or prices.
- Lists, outfits, budget and progress are real and kept on the phone.

Checks: `npm test`, `npm run typecheck`, `npm run lint`.
The APK is built by `.github/workflows/v1-apk.yml` on every push to this branch and attached to a `v1-test-*` release.
