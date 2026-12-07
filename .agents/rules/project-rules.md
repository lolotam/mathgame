---
trigger: always_on
description: Mandatory project specification and automatic EXE rebuild rule for IQ Champions Quiz Platform
---

# Project Rules — IQ Champions Quiz Platform

1. Always preserve bilingual support: Arabic (`dir="rtl"`, Arabic-Indic numerals `٠-٩`) and English (`dir="ltr"`, ASCII numerals `0-9`), plus all 5 themes, 4 clock styles, 3D Village Map, and Web Audio sound effects.
2. **Mandatory Post-Update EXE Rebuild**: Whenever you modify any application file (`*.html`, `*.css`, `*.js`, `server.js`, `manifest.json`, `icons/*`), you MUST:
   - Run `node --check` on all modified `.js` files.
   - Run `npm run build:exe` to regenerate `dist/Mathgame-Desktop.exe` and verify exit code 0 before reporting completion.
   - If `android/` is present, run `npm run cap:sync` so mobile web assets stay in sync (and rebuild the APK if Android SDK/JDK are available).
3. Keep `package.json` `"type": "commonjs"` so Node resolves `server.js` and `electron-main.js` cleanly regardless of parent directory configs.
