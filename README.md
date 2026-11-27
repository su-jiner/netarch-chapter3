# Bio-Age Dashboard — Hero + Web Preview + Windows EXE

A production-ready, single-page hero experience for **Bio-Age**, a fictional longevity-intelligence
dashboard. Deep near-black ground, warm copper/clay light, and a dark asymmetric composition with the
live product panel forming the bright right-hand strip.

The project now ships in three forms:

1. **Web build** — fully self-contained, fonts included, deployable to any static host.
2. **LAN web preview** — serve the production build to phones and other computers on the same Wi-Fi.
3. **Windows desktop app** — Electron 22.3.27 / Chromium 108, packaged for Windows 7 SP1 through
   Windows 11, with x64 and 32-bit `ia32` builds.

## Stack

- **Vite 5** + **React 18** + **TypeScript**
- **Tailwind CSS 3.4** with custom palette tokens
- **Framer Motion 11** for entrances and micro-interactions
- **Lucide React** for all iconography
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

The built `dist/` folder is a pure static site. Upload its **contents** (not the folder itself) to
Netlify, Cloudflare Pages, GitHub Pages, an object-storage bucket, or any web server to get a public
URL. `vite.config.ts` uses `base: './'` so the build also works when hosted in a sub-directory.

## Run the desktop app

```bash
npm run desktop      # build once, then launch Electron
```

On launch the desktop shell starts a small HTTP server on `0.0.0.0:4173` and loads the same production
build from `127.0.0.1`. If port 4173 is taken, it automatically falls back to an ephemeral port and
shows the real address in the Preview menu.

Desktop-only preview affordances:

- A **Web preview** button in the navbar opens the site in the default browser.
- **Preview → Open Web Preview in Browser** (`Ctrl+Shift+P`) does the same.
- **Preview → Copy Local Preview Link** copies `http://127.0.0.1:<port>`.
- **Preview → Copy LAN Preview Link** copies the `http://<LAN-IP>:<port>` address for phones.
- **Preview → Show Preview Addresses…** displays both URLs and explains the firewall requirement.

The LAN address is only reachable from the same network. The app does **not** create a public tunnel.
For a permanent public link, host the `dist/` contents as described above.

### Desktop security choices

- `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`; the renderer sees only a small
  frozen `window.bioAgeDesktop` bridge.
- The local server serves only files under `dist/`, adds CSP, `nosniff`, `no-referrer` and
  `frame-ancestors 'none'` headers.
- New windows and external navigation are denied by default; permission requests (camera, mic,
  clipboard read, etc.) are rejected.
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

Output goes to `release/`. Because both architectures are requested, electron-builder produces both
a combined package and per-architecture packages:

| File | Architecture | Best for |
| --- | --- | --- |
| `Bio-Age-Setup-1.0.0.exe` | x64 + ia32 | One installer for every supported PC; picks the right payload automatically |
| `Bio-Age-Setup-1.0.0-x64.exe` | x64 | 64-bit Windows 7 SP1 / 8 / 8.1 / 10 / 11 |
| `Bio-Age-Setup-1.0.0-ia32.exe` | 32-bit | 32-bit Windows 7 SP1 / 8 / 8.1 / 10 |
| `Bio-Age-Portable-1.0.0.exe` | x64 + ia32 | No-install portable launcher for either architecture |
| `Bio-Age-Portable-1.0.0-x64.exe` | x64 | No-install, 64-bit |
| `Bio-Age-Portable-1.0.0-ia32.exe` | 32-bit | No-install, 32-bit Windows 7 |

The installer is per-user, does not require administrator rights, and installs under
`%LOCALAPPDATA%\Programs\Bio-Age`. The portable build extracts to a temporary folder at launch.

The exe files are **unsigned**. Windows SmartScreen / SmartScreen on Windows 7 may show an “unknown
publisher” warning; there is no code-signing certificate in this project.

### Windows compatibility

| OS | Status | Notes |
| --- | --- | --- |
| Windows 11 / 10 (64-bit) | ✅ | Use x64 package |
| Windows 10 (32-bit) | ✅ | Use ia32 package |
| Windows 8.1 / 8 | ✅ | Electron 22 is the last supported line; x64 or ia32 |
| Windows 7 SP1 (64-bit) | ✅ intended | Electron 22 / Chromium 108; needs SP1 + SHA-2 updates |
| Windows 7 SP1 (32-bit) | ✅ intended | Use ia32; same updates required |
| Windows Vista / XP | ❌ | No supported Chromium/Electron runtime |
| Windows 7 without SP1 | ❌ | Not supported by Chromium 108 |

Windows 7 must be **Service Pack 1** and should have the SHA-2 servicing updates
**KB4474419** and **KB4490628** installed. A machine that has not been updated since 2019 may fail to
launch modern Chromium binaries.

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
    Navbar.tsx                 Transparent → glass header, mobile sheet
    PreviewButton.tsx          Desktop-only “Web preview” control (bridge-gated)
    Hero.tsx                   Asymmetric hero, atmosphere layers, press strip
    DashboardPanel.tsx         Interactive dashboard mock (ring, systems, stats, sparkline)
    SocialProof.tsx            Cohort numbers, member quote, footer
    AssessmentDialog.tsx       Accessible intake modal + success state
  types/desktop.d.ts           Preload bridge typings
electron/
  main.cjs                     Window, local HTTP server, Preview menu, security policy
  preload.cjs                  contextBridge surface
build/
  icon.svg / icon.png          App icon source and 512 px raster
scripts/
  capture.mjs                  Responsive web screenshots
  interactions.mjs             Web interaction/focus tests
  audit.mjs                    axe-core WCAG audit
  desktop-qa.mjs               Raw-CDP Electron bridge/preview QA
  make-icon.mjs                SVG → PNG icon render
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
- Mobile sheet locks body scroll and closes on `Esc` / link selection.
- Dashboard sparkline range control (`7D / 30D / 90D`) swaps the series and velocity figure.
- Stat cards lift on hover; ring fills and bars grow on first view.
- “Start your assessment” / nav CTA open a keyboard-accessible intake dialog with focus trap,
  focus restore and a success state.
- Every animation is transform/opacity only and is disabled under `prefers-reduced-motion`.
- Below-fold content uses `whileInView` (IntersectionObserver) reveals.
- Desktop-only: `Web preview` opens the browser, and the native Preview menu exposes address copying.

## Accessibility & performance

- Semantic landmarks, one `h1`, labelled regions, visible focus rings, skip link.
- Icon-only controls carry `aria-label`; decorative SVG is `aria-hidden`.
- Body/meta text meets WCAG AA against the dark palette; press wordmarks sit at 4.7:1.
- Inputs are native, labelled and validated; dialog is `role="dialog"` with `aria-modal`.
- No external font request; self-hosted WOFF2/WOFF keeps the offline build fully styled.
- Production bundle: ~96.5 kB gzip JS, ~8.4 kB gzip CSS plus bundled font files.

## QA

Web, at 375 / 768 / 1024 / 1280 / 1536 px via local Edge:

- No horizontal overflow at any width; the hero is exactly 900 px at 1280×900.
- axe-core WCAG 2 A/AA: **0 violations** at 1280, 375 and the intake dialog.
- Interaction tests pass: range path changes, `7D` toggles, dialog focuses `intake-name`, `Esc`
  closes after exit animation, focus restores to “Start your assessment”, header becomes
  `rgba(9, 7, 17, 0.7)` + `blur(24px)`, mobile menu has 3 links and closes on selection.

Desktop, via Electron 22.3.27 remote debugging on this machine:

- Preload bridge exposes `isDesktop`, `getPreviewInfo`, `openPreview`, `copyPreviewLink`.
- Preview server returns HTTP 200 for both `http://127.0.0.1:4173` and the LAN URL.
- Both `Inter` and `Space Grotesk` report loaded (`document.fonts.check`).
- `Web preview` button visible from first paint; the modal opens with focus on `intake-name` and
  closes on `Esc`.
- No runtime or console errors under the desktop CSP.
- Packaged x64 and ia32 builds launch (the ia32 build reports `Windows NT 10.0; WOW64`), both serve
  HTTP 200 from the embedded server.
- The universal NSIS installer was silently installed to a test directory, the installed app
  launched and passed the same bridge test, and the uninstaller removed the installed files, the
  uninstall registry key and the Start Menu shortcut.

```bash
npm run preview
node scripts/capture.mjs
node scripts/interactions.mjs
node scripts/audit.mjs

# desktop QA — run the app with a debugging port first:
#   node_modules\.bin\electron.cmd . --remote-debugging-port=9333
node scripts/desktop-qa.mjs
```

The web QA scripts use the local Microsoft Edge install and `playwright-core`; adjust the
`executablePath` at the top of each script if Edge lives elsewhere. The desktop script uses raw CDP
because Playwright’s `connectOverCDP` does not support Electron’s browser-context model.

Windows 7 compatibility is configured against Electron’s official legacy-support ceiling; the
deliverables in `release/` were built on Windows 10/11 and have not been run on a physical Windows 7
machine in this environment.
