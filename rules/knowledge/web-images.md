# Website photos: search, contact sheet, crops and credits with kits/web/photos.js
applies_to: sites, shops and app previews needing stock photos
verified: Commons search and export tested 2026-12-16
sources: Wikimedia Commons imageinfo, Openverse API, Pexels API, Pixabay API, https://help.unsplash.com/en/articles/2511245-unsplash-api-guidelines

1. Use the user's photos first. For missing slots use the web kit's photos.js in place from shared tools (sharp). See its README for the JSON and commands. Never write a downloader, contact-sheet or resize script.
2. Give 2–4 English search words per slot. Use generic subjects, no client details. The tool skips blocked sources. No challenge solving or long retries. No good choice after two searches: use a captioned placeholder at final size and tell Ailee.
3. Inspect sheet.jpg. Choose a coherent set by number: subject, lighting, room for text, crop. Reject identifiable faces, plates, watermarks, misleading locations, AI images and editorial-only material. A logo rejects a frame only when it is obvious: in the foreground and clearly readable (a sign, a big print). Small maker marks on equipment, clothes or tech are fine; crop if it is easy (owner, 2026-12-16). Check the source page and any attribution or release conditions. A licence alone does not clear likenesses or brands.
4. Prepare the selected crops with the kit. Inspect the 1600 px results at full size, the whole frame with its background, for the same risks and compression damage. If a file fails or looks wrong, pick another ID. Ship local files, keep SOURCES.md, record its path in memory. Show required credits with source, author, licence link and changes on the site. Keep BY-SA adaptations under their source licence.
5. Set width/height, srcset (800w, 1600w), sizes and meaningful alt in the site's language (empty for decoration). Prioritize the hero, lazy-load below the fold. Use consistent grading and framing.

## Verify
Check crops, sharpness and text contrast in the project's page-check frames at 360, 390, 768, 1440 and 1920 px. Confirm every shipped photo has a credit.
