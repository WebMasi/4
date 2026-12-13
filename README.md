# Teo Marlen — portfolio

A one-page, interactive Three.js portfolio prototype.

## Run locally
```bash
npm install
npm run dev
```
Open the local URL printed by Vite. For production: `npm run build`.

## Notes
- Three.js is bundled from npm; there are no runtime image, font, or API requests.
- Geist and Instrument Serif are declared as local fonts. To guarantee exact typography on every device, add licensed `.woff2` files to `public/fonts` and update `@font-face` URLs in `src/style.css`.
- The central designer is currently a procedural low-poly-style silhouette with subtle idle motion. The brief's baked Mixamo animation requires a locally supplied, licensed `.glb`/`.gltf` character asset; no such asset was provided, so the app does not fetch one remotely.
- The 36 cases are sample placeholders with editable names and descriptions in `src/main.js`.
- Impeccable CLI is not required to run this app. If you want to use it as a design workflow in this project, run `npx impeccable install` in the project folder after installing Node.js.
