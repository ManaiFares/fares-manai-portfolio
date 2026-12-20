# Fares Manai, portfolio

The personal portfolio of Fares Manai, a UI/UX and graphic designer based in Tunis. It is a 16-bit pixel-art site that plays like a game: a title screen, an About quest log, a short cutscene, and three stages of work (screens and systems, marks and logos, walls and posters), with a small shooter on its own page.

## Built with

- Plain HTML, CSS and JavaScript. No framework and no build step.
- [GSAP](https://gsap.com) with ScrollTrigger for scroll animation, and [Lenis](https://lenis.darkroom.engineering) for smooth scrolling (both are in `vendor/`).
- Canvas for the pixel effects, the cutscene backdrops and the game.
- Web Audio for the optional cutscene sound effects.
- The pixel fonts Press Start 2P and VT323, served from `vendor/`.

## Run it

The site is static, so any file server works. From this folder:

```
npx serve
```

or

```
python -m http.server 8000
```

then open `http://localhost:8000`.

## Folders

- `index.html` is the portfolio and `game.html` is the shooter.
- `css/` holds the styles: `site.css` for the page and `door.css` for the door transition that `game.html` shares.
- `js/` holds one script per feature (scrolling, transitions, cutscene, case views, quiz, game).
- `work/` holds the optimized project images and short animations.
- `cut/`, `theme/` and `game/` hold the sprite sheets and backdrops.
- `vendor/` holds the libraries and fonts.

## Contact

manaifares.designz@gmail.com

## License

© 2026 Fares Manai. All rights reserved.
