# Bio-Age Dashboard — Hero, Share Preview, Web + Windows

A production-ready, single-page hero experience for **Bio-Age**, a fictional longevity-intelligence
dashboard. Deep near-black ground, warm copper/clay light, and a dark asymmetric composition with the
live product panel forming the bright right-hand strip.

The project ships in four forms:

1. **Public website** — GitLab Pages, live at
   **https://bio-age-dashboard-83cbf5.static.xyaax.com**
2. **LAN web preview** — serve the production build to phones and other computers on the same Wi-Fi.
3. **Windows desktop app** — Electron 22.3.27 / Chromium 108, packaged for Windows 7 SP1 through
   Windows 11, with x64 and 32-bit `ia32` builds.
4. **Share panel** — one in-app dialog with QR codes for local, LAN and public links.

Repository: **https://gitx.cn.xyaax.com/Sujiner/bio-age-dashboard**

## Stack

- **Vite 5** + **React 18** + **TypeScript**
- **Tailwind CSS 3.4** with custom palette tokens
- **Framer Motion 11** for entrances and micro-interactions
- **Lucide React** for all iconography
- **qrcode.react 4** for client-side QR codes (no network request)
- **Inter** (body) + **Space Grotesk** (display), self-hosted from `@fontsource` — no Google Fonts
  request, so the page renders identically offline
- **Electron 22.3.27** + **electron-builder 24.13.3** for the desktop packages

No images or video assets are required — the atmosphere, grain, orbital rings and dashboard are pure
CSS/SVG, so the page stays crisp at every resolution and loads fast.

## Run the website

```bash
npm install
npm run dev          # localhost:5173
npm run build        # type-check + production build → dist/
npm run preview      # production preview, localhost:4173
npm run preview:lan  # production preview exposed on the LAN, port 4173
```

`npm run preview:lan` prints a `Network:` address such as `http://192.168.1.12:4173`. Open that
address on a phone or another computer on the same Wi-Fi. If Windows Firewall asks, allow Node.js /
Bio-Age on private networks.

`vite.config.ts` uses `base: './'`, so `dist/` works at a domain root, in a GitLab Pages sub-path, or
inside any static host folder. Upload the **contents** of `dist/` (not the `dist` folder itself).

## Share / preview panel

Click **Share** in the navigation bar to open an accessible dialog with:

- A **QR code** generated locally for the selected address
- **Public website** — the deployed Pages or custom domain
- **Local network** — `http://<LAN-IP>:<port>` from the desktop shell
- **This computer** — `http://127.0.0.1:<port>` for the desktop window
- **Copy link** and **Open link** actions, with a clipboard fallback for plain-HTTP LAN origins

In a normal browser the dialog shares the current public URL. In the Windows desktop app it reads
the live addresses from the preload bridge. The QR contains the URL itself; nothing is uploaded and
no third-party QR service is contacted.

### Desktop preview menu

- **Preview → Open Web Preview in Browser** (`Ctrl+Shift+P`)
- **Preview → Open Public Website** (when a public URL is configured)
- **Preview → Copy Local / LAN / Public Link**
- **Preview → Show Preview Addresses…** shows all three addresses and the firewall note

### Public URL for the desktop build

`electron/main.cjs` resolves the public address in this order:

1. `BIOAGE_PUBLIC_URL` environment variable
2. `public-url.txt` next to a portable `.exe`
3. `resources/public-url.txt` in an installed build (copied from `electron/public-url.txt`)
4. `electron/public-url.txt` during development

The repository's `electron/public-url.txt` contains the live Pages URL, so packaged EXEs show the
public address by default. Replace that file and rebuild to change it. A deployed custom domain would
be written there as well.

## Deploy

### GitX / GitLab Pages (current path)

Pushing `main` to the GitX repository triggers `.gitlab-ci.yml`:

```text
npm ci → npm run build → dist copied to public → GitLab Pages
```

The live URL is **https://bio-age-dashboard-83cbf5.static.xyaax.com**. View it under
**Settings → Pages** or the `pages` job in **CI/CD → Pipelines**.

### Custom domain or own server

See **[`deploy/README.md`](deploy/README.md)** and **[`deploy/nginx.conf`](deploy/nginx.conf)** for:

- Binding `bio-age.xyaax.com` to GitLab Pages (CNAME / TXT verification)
- Uploading `dist/` to a VPS with nginx, cache headers, CSP and `try_files`
- DNS A records and `certbot --nginx`

`bio-age.xyaax.com` currently has **no public DNS record**, so it is not live yet; the Pages
`static.xyaax.com` address above is the working public link. Add the DNS records before claiming the
brand domain.

## Run the desktop app

```bash
npm run desktop      # build once, then launch Electron
```

On launch the desktop shell starts a small HTTP server on `0.0.0.0:4173` and loads the same production
build from `127.0.0.1`. If port 4173 is taken, it automatically falls back to an ephemeral port and
shows the real address in the Preview menu and share dialog.

### Desktop security choices

- `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`; the renderer sees only a small
  frozen `window.bioAgeDesktop` bridge.
- The local server serves only files under `dist/`, adds CSP, `nosniff`, `no-referrer` and
  `frame-ancestors 'none'` headers.
- External navigation and new windows are restricted to the local/LAN/public preview allowlist.
- Permission requests (camera, mic, clipboard read, etc.) are rejected.
- Set `BIOAGE_PREVIEW_HOST=127.0.0.1` before launch to bind the preview server to this computer only.
  The default `0.0.0.0` enables the LAN preview.
- On very old GPUs that render a black window on Windows 7, launch with `--disable-gpu` or set
  `BIOAGE_DISABLE_GPU=1` to use software compositing.

Logs are written to `%APPDATA%\Bio-Age\bio-age.log` (the folder is created on first launch).

## Build the Windows EXEs

```bash
npm run dist:win        # x64 + ia32, NSIS installer + portable
npm run dist:win:x64    # x64 only
npm run dist:win:ia32   # 32-bit only
```

Output goes to `release/`. When both architectures are requested, electron-builder produces combined
and per-architecture packages:

| File | Architecture | Best for |
| --- | --- | --- |
| `Bio-Age-Setup-1.0.0.exe` | x64 + ia32 | One installer for every supported PC |
| `Bio-Age-Setup-1.0.0-x64.exe` | x64 | 64-bit Windows 7 SP1 / 8 / 8.1 / 10 / 11 |
| `Bio-Age-Setup-1.0.0-ia32.exe` | 32-bit | 32-bit Windows 7 SP1 / 8 / 8.1 / 10 |
| `Bio-Age-Portable-1.0.0.exe` | x64 + ia32 | No-install portable launcher |
| `Bio-Age-Portable-1.0.0-x64.exe` | x64 | No-install, 64-bit |
| `Bio-Age-Portable-1.0.0-ia32.exe` | 32-bit | No-install, 32-bit Windows 7 |

The installer is per-user, does not require administrator rights, and installs under
`%LOCALAPPDATA%\Programs\Bio-Age`. The portable build extracts to a temporary folder at launch.

The exe files are **unsigned**. Windows SmartScreen may show an “unknown publisher” warning; there is
no code-signing certificate in this project.

### Windows compatibility

| OS | Status | Notes |
| --- | --- | --- |
| Windows 11 / 10 (64-bit) | ✅ built + launched here | Use x64 package |
| Windows 10 (32-bit) | ✅ runtime-supported | Use ia32 package |
| Windows 8.1 / 8 | ✅ runtime-supported | Electron 22 is the last supported line |
| Windows 7 SP1 (64-bit) | ✅ runtime-supported, not run on physical Win7 here | Needs SP1 + SHA-2 updates |
| Windows 7 SP1 (32-bit) | ✅ runtime-supported, not run on physical Win7 here | Use ia32; same updates |
| Windows Vista / XP | ❌ | No supported Chromium/Electron runtime |
| Windows 7 without SP1 | ❌ | Not supported by Chromium 108 |

Windows 7 must be **Service Pack 1** and should have the SHA-2 servicing updates **KB4474419** and
**KB4490628** installed. A machine that has not been updated since 2019 may fail to launch modern
Chromium binaries. This is a hard runtime ceiling, not a packaging choice: Electron 22 is the last
Electron line that supports Windows 7, and no current Chromium runs on XP or Vista.

The desktop app itself renders with Chromium 108. For the **web preview in an external browser** on
Windows 7, use Chrome 109, Edge 109 or Firefox ESR 115; Internet Explorer 11 cannot render this
design (no `backdrop-filter` / modern CSS support).

> **Legacy-runtime note:** Electron 22 is end-of-life and no longer receives Chromium security
> patches. That is the cost of Windows 7 support. The app loads only local, bundled files, but if
> Windows 7 is not a requirement, upgrade Electron to a current release.

## Structure

```
src/
  App.tsx                      Page shell, skip link, dialog state
  index.css                    Self-hosted fonts, tokens, glass/grain/orbit utilities
  components/
    Brand.tsx                  Mark + wordmark
    Navbar.tsx                 Transparent → glass header, share button, mobile sheet
    ShareButton.tsx            Navbar share affordance (web + desktop)
    ShareDialog.tsx            QR + Local/LAN/Public links, copy/open, focus trap
    Hero.tsx                   Asymmetric hero, atmosphere layers, press strip
    DashboardPanel.tsx         Interactive dashboard mock (ring, systems, stats, sparkline)
    SocialProof.tsx            Cohort numbers, member quote, footer
    AssessmentDialog.tsx       Accessible intake modal + success state
  types/desktop.d.ts           Preload bridge typings
electron/
  main.cjs                     Window, local HTTP server, public URL, Preview menu, security
  preload.cjs                  contextBridge surface
  public-url.txt               Deployed public address used by the desktop build
build/
  icon.svg / icon.png          App icon source and 512 px raster
deploy/
  README.md                    GitLab Pages, domain and VPS deployment runbook
  nginx.conf                   Direct-server nginx site with CSP/cache rules
scripts/
  capture.mjs                  Responsive web screenshots
  interactions.mjs             Web interaction/focus tests
  share-qa.mjs                 Share dialog/QR/clipboard/viewport tests
  audit.mjs                    axe-core WCAG audit (page + intake + share)
  desktop-qa.mjs               Raw-CDP Electron bridge/preview QA
  make-icon.mjs                SVG → PNG icon render
.gitlab-ci.yml                 Pages build and deploy
```

## Design system

| Token | Value | Use |
| --- | --- | --- |
| `--bg` | `#090711` | Page ground |
| `--surface` | `#20191f` | Surfaces |
| `--clay` | `#442b29` | Warm mid-tone shadows |
| `--copper` | `#764a3a` | Gradients, glow |
| `--sand` | `#ae886f` | Accent, metadata |
| `--shell` | `#d8bb9f` | Chips, highlights |
| `--cream` | `#f4e9dc` | Primary text |

Type scale: 9–19 px UI/metadata, 26–40 px section stats, fluid 38–68 px hero headline
(`clamp(2.4rem, 7.2vw, 4.25rem)`), Space Grotesk display at −0.045em tracking. Radii: 8 px chips,
12 px buttons/inputs, 20 px panels/modals.

## Interaction notes

- Header becomes glass with a 1px bottom border after 16 px of scroll.
- Mobile sheet locks body scroll and closes on `Esc` / link selection; it includes a Share preview row.
- Dashboard sparkline range control (`7D / 30D / 90D`) swaps the series and velocity figure.
- Stat cards lift on hover; ring fills and bars grow on first view.
- “Start your assessment” / nav CTA open a keyboard-accessible intake dialog with focus trap,
  focus restore and a success state.
- Share dialog traps focus, closes on `Esc`/backdrop, restores focus to the Share button, switches the
  QR when another address is selected, and copies via Clipboard API or a legacy fallback.
- Every animation is transform/opacity only and is disabled under `prefers-reduced-motion`.

## Accessibility & performance

- Semantic landmarks, one `h1`, labelled regions, visible focus rings, skip link.
- Icon-only controls carry `aria-label`; decorative SVG is `aria-hidden`.
- Body/meta text meets WCAG AA against the dark palette; press wordmarks sit at 4.7:1.
- Inputs are native, labelled and validated; dialogs use `role="dialog"` + `aria-modal`.
- QR SVG exposes a `<title>`; share entries use `aria-pressed`, and copy status is `aria-live`.
- Production bundle: ~336.5 kB JS (~105.4 kB gzip), ~42 kB CSS (~8.8 kB gzip), plus bundled fonts.
- No external font or QR request; the offline build is fully styled.

## QA

Web, at 375 / 768 / 1024 / 1280 / 1536 px via local Edge:

- No horizontal overflow at any width; the hero is exactly 900 px at 1280×900.
- axe-core WCAG 2 A/AA: **0 violations** at 1280, 375, the intake dialog and the share dialog.
- Interaction tests pass: range path changes, `7D` toggles, dialog focuses `intake-name`, `Esc`
  closes, focus restores to “Start your assessment”, header becomes `rgba(9, 7, 17, 0.7)` +
  `blur(24px)`, mobile menu links work.
- Share QA passes at 1280 and 375, including the three-address desktop layout at 375 px: QR SVG
  renders at 160 px with a title, copy produces the exact URL, the modal fits/scrolls within the
  viewport, and focus returns to Share after `Esc`.

Public site:

- `https://bio-age-dashboard-83cbf5.static.xyaax.com` returns HTTP 200 (HTML + hashed JS/CSS).
- `base: './'` makes assets resolve correctly under the Pages sub-path.

Desktop, via Electron 22.3.27 remote debugging on this machine:

- Preload bridge exposes `isDesktop`, `getPreviewInfo`, `openPreview`, `openExternal`,
  `copyPreviewLink`.
- Preview server returns HTTP 200 for `http://127.0.0.1:4173` and the LAN URL.
- Both `Inter` and `Space Grotesk` report loaded (`document.fonts.check`).
- Share dialog shows local, LAN and public addresses; QR opens the selected URL.
- No runtime or console errors under the desktop CSP.

```bash
npm run preview
node scripts/capture.mjs
node scripts/interactions.mjs
node scripts/share-qa.mjs
node scripts/audit.mjs

# desktop QA — run the app with a debugging port first:
#   node_modules\.bin\electron.cmd . --remote-debugging-port=9333
node scripts/desktop-qa.mjs
```

The web QA scripts use the local Microsoft Edge install and `playwright-core`; adjust the
`executablePath` at the top of each script if Edge lives elsewhere. The desktop script uses raw CDP
because Playwright’s `connectOverCDP` does not support Electron’s browser-context model.

Windows 7 compatibility is configured against Electron’s official legacy-support ceiling; the
deliverables in `release/` were built and launched on Windows 10/11 and have not been run on a
physical Windows 7 machine in this environment.
