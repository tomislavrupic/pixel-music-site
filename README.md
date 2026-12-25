# PXL Music website

Public product page and signed app downloads. Application source remains in the private `tomislavrupic/pixel_music` repository. GitHub Pages serves the root of `main`.

## PXL Music 0.5.1

The site features native Create, Library, Voice, Light mode and Taste screenshots and ten local recordings. Four full tracks lead the collection with Ruach FTW 4.6B v2 BF16. They are *Two Stops Past*, *Afterimage*, *Loose Change* and [*Human Error*](https://tomislavrupic.github.io/pixel-music-site/#human-error). The public release includes the signed app ZIP, signed DMG and Sirius integration ZIP. The checksum file lists all three.

[*Glass Orchard*](https://tomislavrupic.github.io/pixel-music-site/#glass-orchard) previews [ACE Music](https://acemusic.ai) v1 Flash with the 4-bit MLX language model. It was rendered locally in a development build. The 0.5.1 download does not include Flash.

## Compare the takes

[Two Stops Past](https://tomislavrupic.github.io/pixel-music-site/compare-two-stops-past.html) compares the original Ruach FTW vocal with Flash 4-bit and BF16. [Human Error](https://tomislavrupic.github.io/pixel-music-site/compare-human-error.html) compares Ruach FTW and Flash 4-bit. The comparisons use separate listening copies with fixed gain. Their audio loads on demand. The original masters remain local.

## Publishing

After signing and notarizing a new release, add its DMG to `downloads/`, regenerate SHA256SUMS, and update the download links and `latest.json`. Do not publish app source or credentials.

The 0.2.2 app checks `latest.json` and opens this website's public download section. Installation remains manual. Older 0.2.1 installations still link to private releases and should update using this website.

## PXL Music artwork

The header and privacy page use `assets/pxl-music-logo.svg`. The waveform mark in `assets/pxl-music-mark.svg` is the favicon. The hero uses `assets/pxl-music-glass.jpg`.

The Adriatic banner layers the SVG logo and live text over `assets/pxl-music-adriatic.jpg`. The 1200 × 630 JPEG at `assets/pxl-music-social.jpg` is a browser capture of this composition for Open Graph and Twitter cards. Keep the image URLs, dimensions and alt text in `index.html` in sync with the preview.

## Motion provenance

Frequency meters, signal pulses and diagonal scanning are standalone CSS adaptations of Neko City Builder's `src/ui/pixel-universe.css` room-meter/signal-pulse patterns and `src/ui/signal-progress.css` signal-progress-scan pattern, inspected on 2026-09-13. Neko was used read-only. No runtime dependency, characters, archive assets or Neko application code is included. Motion can be paused and follows the system reduced-motion preference.

Space Grotesk from google/fonts is bundled under the SIL Open Font License in `assets/fonts/OFL.txt`.
