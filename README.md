# Aviprit Shah · Developer profile

[**View the live card ↗**](https://programmer765.github.io/avefold-assignment/) · [Portfolio](https://aviprit.vercel.app) · [LinkedIn](https://www.linkedin.com/in/aviprit-shah-5bb23a190/)

A responsive profile card that brings my technical skills, competitive programming profiles, and contact links together. Click the portrait to visit my portfolio, or press **Ctrl + K** (**⌘ + K** on Mac) and type `git` to find my GitHub profile.

## Demo

[![Particles follow the pointer, the theme changes in a circular reveal, and the command palette filters for GitHub](docs/screenshots/demo.gif)](https://programmer765.github.io/avefold-assignment/)

## Screenshots

| Light theme | Dark theme |
| :---: | :---: |
| [![Light profile card with a teal particle background](docs/screenshots/light.png)](docs/screenshots/light.png) | [![Dark profile card with a deep blue background and glowing particles](docs/screenshots/dark.png)](docs/screenshots/dark.png) |

## Features

- **Light and dark themes.** The card starts with your system preference and remembers your selection when local storage is available. In supported browsers, a circular reveal spreads from the theme button.
- **Command palette.** Search for a coding profile, open a contact link, or switch themes without leaving the keyboard.
- **Interactive background.** Nearby particles follow the pointer and their connections brighten. The card tilts gently with mouse movement.
- **Responsive layout.** The portrait sits in a curved cutout. On narrow screens, coding platform icons stack above their labels.
- **Reduced motion.** The card respects your device’s reduced-motion setting by disabling the tilt, moving particles, and animated theme reveal.

## Command palette

Tap the magnifying glass or use the shortcuts below.

| Action | Shortcut |
| --- | --- |
| Open or close | `Ctrl + K` or `⌘ + K` |
| Filter commands | Type a name, such as `LeetCode` or `theme` |
| Move through results | `↑` / `↓` |
| Run the selected command | `Enter` |
| Dismiss | `Esc` |

## Run locally

Clone the repository or [download the ZIP](https://github.com/programmer765/avefold-assignment/archive/refs/heads/main.zip) and extract it.

```sh
git clone https://github.com/programmer765/avefold-assignment.git
cd avefold-assignment
```

Open `index.html` in a browser. The compiled JavaScript and portrait are included, so there’s no build step or local server required to view the card.

## Customize the card

Edit `index.html` for the profile, skills, and links. Replace `avatar.jpg` with a square portrait and adjust the theme colors in `style.css`. The palette builds its link list from the card’s navigation links.

For interaction changes, edit `script.ts` and regenerate `script.js` with Node.js and npm installed.

```sh
npx --yes --package typescript@5.9.3 tsc script.ts --strict --target es2020 --module none
```

Commit both script files together. GitHub Pages publishes the repository root from the `main` branch.

Coding platform icons courtesy of [Simple Icons](https://simpleicons.org/).
