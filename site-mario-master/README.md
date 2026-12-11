# Super Mario Bros. — Fan experience

Static fan project based on the original HTML/CSS tutorial. The homepage retains the original movie logo, background video and Mario/Luigi image and adds six chapters: story, characters, worlds, power-ups, wallpapers and trailer.

## Run locally
From the repository root, run `python -m http.server 8000 --directory site-mario-master`, then open http://localhost:8000. No npm, build or external animation library is required. Deploy `site-mario-master` as a static site; keep all relative asset paths intact.

## Features
- Responsive cinematic layout, scroll progress, parallax and scroll-triggered reveals.
- Sticky chapter navigation, native keyboard controls and reduced-motion handling.
- Character selector, collectible power-ups, three original downloadable SVG illustrations.
- Background video pauses when out of view or when the tab is hidden.
- Trailer opens the original YouTube link; no ticket purchase flow or external tracking was added.

## Manual verification
Check the homepage at desktop and mobile widths; navigate every anchor; use Tab and arrow keys in the character selector; open/reset all four power-ups; download each wallpaper; toggle background video; test with reduced motion and with JavaScript disabled.

Unofficial fan project, not affiliated with Nintendo or Illumination. Original movie assets remain subject to their respective rights holders.
