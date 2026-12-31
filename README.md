# mkcalender

تقويم المحطات — Your Calendar: a station calendar for the operation and maintenance teams in Mubarak Al-Kabeer.

Live site: https://yourcalendermk.netlify.app

- `index.html`: the whole app (login, home, teams, calendar, map)
- `sw.js`, `manifest.webmanifest`, `icons/`: installable app (PWA)
- `maps/`: map images

It's a static site with no build step, deployed to Netlify as is.

## personal-2027/

رزنامتي ٢٠٢٧: a separate personal 2027 calendar (installable, works offline). Tasks and notes are stored on the device only, never sent anywhere. It has its own Netlify project; deploy the `personal-2027` folder as is, not the repository root. When changing files, bump the cache name in `personal-2027/sw.js`.
