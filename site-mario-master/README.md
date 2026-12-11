# Super Mario Bros. — Cinematic fan site

Static website, deploy the folder `site-mario-master` with no build step. Run locally with `python -m http.server 8000 --directory site-mario-master`.

The original video-led opening has been restored in spirit, with a height-constrained desktop hero, simple navigation, distinct cast renders, real film scenes, interactive power-ups and trailer. No external JS or CSS dependencies. Styles and scripts use a new versioned filename to prevent old cache mixing.

Media: original local hero assets, plus remote movie artwork documented in `MEDIA-SOURCES.md`. If you have permission to store the art, optionally run `python scripts/vendor-art.py` from this folder with Internet access, and commit the resulting images and HTML. The current deployed version uses verified external URLs. No fake vector conversion of 3D renders.

Check desktop (1366×768 and 1920×1080), mobile (390×844), short landscape, keyboard selection, power-up buttons, reduced motion and deployment under `/mario/`.
