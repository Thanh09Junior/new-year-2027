# 2027 New Year Card (EN / VI)

A static, bilingual (Vietnamese and English) Gregorian New Year 2027 greeting card built with plain HTML, CSS, and vanilla JavaScript. Designed to host directly on GitHub Pages with no build step and no third-party runtime requests.

## Features

- **Bilingual (VI / EN):** Instant language switch preserving scroll state, defaulting to browser language (`localStorage` only, no cookies).
- **Dual themes:** Daylight cotton-paper palette and Evening dark-indigo palette with a warm vermilion and antique-gold accent.
- **Interactive New Year's Eve touches:** Live countdown (`Local` or `UTC+7`), midnight celebration toggle with subtle geometric bursts, and a tear-off *lịch bloc* sheet (`31 Dec 2026` → `1 Jan 2027`) paired with an open January 2027 month sheet.
- **Accessibility & print:** Self-hosted fonts, `Motion: On / Off` control, `prefers-reduced-motion` support, strict `Content-Security-Policy`, and a print stylesheet for A4 keepsake printing.

## Local Preview

Open `index.html` in a browser, or serve the folder locally:

```sh
python -m http.server 8000
```

Then visit `http://127.0.0.1:8000/`.

## Resources & References

To maintain transparency alongside the **GNU General Public License v3.0 (GPL-3.0)**, the following external resources and public references were used in this project:

| Resource / Reference | Purpose | License / Source |
| :--- | :--- | :--- |
| **Be Vietnam Pro** (`.woff2` subsets, weights 400–700, Vietnamese + Latin-Ext + Latin) | Self-hosted primary typeface bundled under `assets/fonts/` | **SIL Open Font License 1.1** — Copyright 2021 The Be Vietnam Pro Project Authors ([github.com/bettergui/BeVietnamPro](https://github.com/bettergui/BeVietnamPro)) |
| **Asto / V.T.Thanh site** | Visual identity reference (white-fox motif, cobalt eye glint, zero-cookie static hygiene) | [thanh09junior.vercel.app](https://thanh09junior.vercel.app/) |
| **Google Antigravity 2.0 announcement** | Public context reference for the May 2026 release mentioned in the timeline | [antigravity.google/blog/introducing-google-antigravity-2](https://antigravity.google/blog/introducing-google-antigravity-2/) |
| **Inline SVG artwork & endpaper pattern** | Header fox crest (`assets/favicon.svg`), starburst, blossom branch, seal stamps, and repeating lattice background | Original hand-coded vector markup in this repository |
| **Gregorian calendar alignment** | Verified Dec 31, 2026 (Thursday), Jan 1, 2027 (Friday), and 2027 common-year length (365 days) | Standard ISO/Gregorian calendar |

## License

Source code in this repository is intended to be distributed under the **GNU General Public License v3.0 (GPL-3.0)** ([gnu.org/licenses/gpl-3.0.html](https://www.gnu.org/licenses/gpl-3.0.html)).

Self-hosted font files under `assets/fonts/` remain licensed under their original **SIL Open Font License 1.1** as noted above.
