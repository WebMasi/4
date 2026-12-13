# Teo Marlen — GitHub Pages edition

This version is configured for GitHub Pages. Vite bundles Three.js, JavaScript and CSS into `dist/`, and uses relative asset paths so it works in a repository URL such as `https://USER.github.io/REPOSITORY/`.

## Publish on GitHub

1. Extract this ZIP.
2. Upload **the contents of this folder** to the root of your GitHub repository (keep `.github/workflows/deploy.yml`).
3. Commit the files to the `main` branch.
4. In GitHub, open **Settings → Pages**.
5. Under **Build and deployment → Source**, select **GitHub Actions**.
6. Open the **Actions** tab and wait for `Deploy portfolio to GitHub Pages` to finish.
7. Open the Pages URL shown in **Settings → Pages**.

Every push to `main` will rebuild and publish the site automatically.

## Local preview

```bash
npm install
npm run dev
```

## Important
- Do not publish the source `index.html` by itself or use GitHub Pages' “Deploy from a branch” mode for this Vite source project. The workflow builds the project first.
- Three.js is bundled from npm; no Three.js CDN is used.
- Font declarations use local system fonts as fallbacks. Add licensed Geist and Instrument Serif `.woff2` files locally if exact typography is required.
- The central character is a procedural placeholder, not a Mixamo model. Replace it with a locally supplied licensed `.glb` model to achieve the requested Mixamo idle animation.
- The 36 case names/descriptions are editable placeholders in `src/main.js`.
