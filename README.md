# 2027 New Year Card (EN / VI)

A static, bilingual (Vietnamese and English) Gregorian New Year 2027 greeting card consolidated into a single `index.html` (with self-hosted binary fonts and favicon under `assets/`). Designed to host directly on GitHub Pages with no build step and no third-party runtime requests.

## Features

- **Bilingual (VI / EN):** Instant language switch preserving scroll state, defaulting to browser language (`localStorage` only, no cookies).
- **Dual themes:** Daylight cotton-paper palette and Evening dark-indigo palette with a warm vermilion and antique-gold accent.
- **Interactive New Year's Eve touches:** Live countdown (`Local` or `UTC+7`), midnight celebration toggle with subtle geometric bursts, and a tear-off *lịch bloc* sheet (`31 Dec 2026` → `1 Jan 2027`) paired with an open January 2027 month sheet.
- **Accessibility & print:** Self-hosted fonts, `Motion: On / Off` control, `prefers-reduced-motion` support, hash-based `Content-Security-Policy` (no `'unsafe-inline'`), and a print stylesheet for A4 keepsake printing.

## Content Security Policy & Maintenance

Because GitHub Pages serves static files without custom HTTP response headers, per-response CSP nonces are not available. To keep all HTML, CSS, and JavaScript inside `index.html` without weakening CSP via `'unsafe-inline'`, `script-src` and `style-src` pin exact **SHA-256 hashes** of the inline blocks (keeping `theme-init` in `<head>` to prevent theme/language flash, plus the combined script at the end of `<body>` and one `<style>` block — 3 hashes total).

The inherent trade-off is that those hashes must be regenerated whenever the inline CSS or JS changes by even 1 byte (browsers normalize `\r\n` to `\n` before hashing, so `index.html` is kept in LF). After editing inline CSS or JS in `index.html`, refresh the hashes with:

```sh
python -c "import base64,hashlib,pathlib,re; q=chr(39); p=pathlib.Path('index.html'); s=p.read_text('utf-8').replace('\r\n','\n').replace('\r','\n'); h=lambda x:q+'sha256-'+base64.b64encode(hashlib.sha256(x.encode('utf-8')).digest()).decode()+q; sc=' '.join(h(m) for m in re.findall(r'<script>(.*?)</script>',s,re.S)); st=' '.join(h(m) for m in re.findall(r'<style>(.*?)</style>',s,re.S)); assert sc and st; s2=re.sub(r'script-src [^;]+','script-src '+sc,re.sub(r'style-src [^;]+','style-src '+st,s,count=1),count=1); p.write_text(s2,'utf-8',newline='\n'); print('Updated:',sc,'|',st)"
```

If this card later grows frequent edits, switching GitHub Pages from branch publishing to a GitHub Actions deploy step can recompute these hashes automatically during deployment.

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
