<div align="center">

# Nuvmark

**Save • Organize • Access**

A modern, minimalist Google Chrome bookmark manager extension featuring a custom New Tab dashboard, smart category organization, favorites, and refined dark and light themes.

[Repository](https://github.com/mdabdulhamidk9/nuvmark-chrome-extension) · [Report a Bug](https://github.com/mdabdulhamidk9/nuvmark-chrome-extension/issues) · [Request a Feature](https://github.com/mdabdulhamidk9/nuvmark-chrome-extension/issues)

![Manifest V3](https://img.shields.io/badge/Chrome%20Extension-Manifest%20V3-087F68)
![React 19](https://img.shields.io/badge/React-19-149ECA)
![TypeScript](https://img.shields.io/badge/TypeScript-5%2F7-3178C6)
![Vite 8](https://img.shields.io/badge/Vite-8-646CFF)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4)

</div>

---

## Table of Contents

- [Introduction](#introduction)
- [Features](#features)
  - [Implemented](#implemented)
  - [Planned](#planned)
- [Screenshots](#screenshots)
- [Tech Stack](#tech-stack)
- [Installation Guide](#installation-guide)
- [Development Setup](#development-setup)
- [Project Structure](#project-structure)
- [Permissions & Privacy](#permissions--privacy)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [Author & Credits](#author--credits)
- [License](#license)
- [Acknowledgements](#acknowledgements)

---

## Introduction

**Nuvmark** transforms the default Google Chrome New Tab page into a calm, structured, and personalized bookmark dashboard. Instead of digging through nested browser menus, you can save websites from the toolbar popup, group them into custom categories with tags, star favorites, search across everything instantly, and reopen the sites you use most from a clutter-free workspace.

All bookmark data is stored locally in your browser using `chrome.storage.local` (with an automatic `localStorage` fallback during local web development). Nuvmark does not require a backend server or user account, and it never modifies Chrome's native bookmarks bar or database.

---

## Features

### Implemented

- **Custom New Tab Dashboard** — Replaces Chrome's default New Tab page with a clean, category-organized bookmark workspace.
- **Independent Fixed-Shell Scrolling** — The left sidebar, top search/navigation bar, greeting, and clock stay fixed in place while only the central bookmark content area scrolls.
- **Categories & Starter Collection** — Ships with 6 starter categories (*Development*, *Design*, *AI Tools*, *Education*, *Entertainment*, *Productivity*), an *Uncategorized* fallback, and 18 sample bookmarks with crisp inline SVG brand logos.
- **Custom Category Management** — Create, edit, recolor, pick icons for, and drag-reorder categories. Safely delete categories by moving bookmarks to another category, sending them to *Uncategorized*, or deleting them together.
- **Full Bookmark CRUD & Organization** — Add, edit, delete, archive, restore, move between categories, and tag bookmarks with multiple labels. Includes automatic URL normalization, domain extraction, site presets, and optional duplicate URL detection.
- **Drag-and-Drop Reordering** — Reorder bookmarks within a category or move them across category sections, and reorder category sections in the sidebar or dashboard.
- **Favorites & Archive Views** — Dedicated views to access starred bookmarks or restore/permanently delete archived links with confirmation dialogs.
- **Instant Multi-Field Search** — Filter bookmarks in real time across title, URL, domain, description, tags, and category.
- **Flexible Sorting** — 7 sort options: *Custom Order*, *Recently Added*, *Recently Updated*, *Alphabetical (A–Z / Z–A)*, *Most Visited*, and *Recently Visited*.
- **Quick Save Extension Popup** — Save the active Chrome tab directly from the extension toolbar popup (`popup.html`), complete with an in-dashboard popup preview modal.
- **Themes & Personalization** — Light, Dark, and System theme modes; personalized greeting name; live date and clock; configurable card density (*Compact*, *Comfortable*, *Spacious*), grid columns, visibility toggles, and open-in-new-tab preference.
- **Backups & Data Portability** — Export/import JSON backups (backward-compatible with legacy *Bookmarkly* backup files), export bookmarks as Netscape-compatible HTML, save/restore local snapshot backups, restore starter defaults, or clear all Nuvmark data.
- **Keyboard Shortcuts**:
  - `Ctrl + K` / `Cmd + K` — Focus and select the search bar
  - `Alt + N` — Open the Add Bookmark modal *(uses `Alt + N` instead of `Ctrl + N` to avoid conflicting with Chrome's New Window shortcut)*
  - `Escape` — Close the active modal/drawer or clear the current search query

### Planned

- Optional cross-device cloud synchronization
- Optional one-way import from Chrome's native bookmark tree
- Remote `<title>` / `<meta>` metadata fetching (currently restricted client-side by browser CORS policies without a backend proxy)
- Command palette and multi-select bulk actions for bookmarks
- Automated unit and end-to-end test suite

---

## Screenshots

> **Note:** Screenshot images have not yet been captured and added to this repository. Once added, place them in a `screenshots/` folder at the repository root and update this section to display them.

| Preview | Expected File Path | Status |
| --- | --- | --- |
| Main New Tab Dashboard | `screenshots/dashboard.png` | Pending |
| Dark Mode | `screenshots/dark-mode.png` | Pending |
| Light Mode | `screenshots/light-mode.png` | Pending |
| Bookmark & Category Management | `screenshots/bookmark-management.png` | Pending |
| Extension Quick Save Popup | `screenshots/extension-popup.png` | Pending |

---

## Tech Stack

The Nuvmark Chrome Extension is built with:

- **[React 19](https://react.dev/)** — Component-based UI and state management hooks
- **[TypeScript](https://www.typescriptlang.org/)** — Static typing across components, services, and Chrome extension APIs
- **[Vite 8](https://vite.dev/)** — Multi-entry bundling for the New Tab dashboard, Quick Save popup, and MV3 service worker
- **[Tailwind CSS 4](https://tailwindcss.com/)** — Utility-first styling via `@tailwindcss/vite` with Light/Dark theme support
- **[Lucide React](https://lucide.dev/)** — Consistent UI and category iconography
- **Chrome Extension Manifest V3** — Modern service-worker architecture, `newtab` override, and toolbar popup
- **Chrome Storage API** — Local persistence via `chrome.storage.local` with automatic `localStorage` fallback for browser dev previews

---

## Installation Guide

Install Nuvmark locally as an unpacked Chrome extension:

1. **Clone the repository**
   ```bash
   git clone https://github.com/mdabdulhamidk9/nuvmark-chrome-extension.git
   cd nuvmark-chrome-extension
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Build the extension**
   ```bash
   npm run build
   ```
   This compiles the production extension bundle into the `dist/` folder.

4. **Load into Google Chrome**
   - Open Google Chrome and navigate to `chrome://extensions/`
   - Enable **Developer mode** using the toggle in the top-right corner
   - Click **Load unpacked**
   - Select the generated **`dist/`** folder from the project directory

5. **Open a new tab**
   - Open a new browser tab to launch the Nuvmark dashboard
   - Pin the Nuvmark icon in the Chrome toolbar for quick access to the **Quick Save** popup

---

## Development Setup

### Prerequisites

- **Node.js** (v18+ recommended; v20+ preferred)
- **npm** (bundled with Node.js)
- **Google Chrome** (or a Chromium-based browser supporting Manifest V3)

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the Vite dev server on port `3000` (`http://localhost:3000`) for rapid UI development using `localStorage` fallback |
| `npm run build` | Builds the production Manifest V3 bundle into `dist/` |
| `npm run preview` | Previews the built `dist/` app in a local browser server |
| `npm run lint` | Runs TypeScript type checking (`tsc --noEmit`) |
| `npm run clean` | Removes the generated `dist/` build output |

### Notes for Extension Development

- The build outputs three entry points configured in `vite.config.ts`:
  - `index.html` — New Tab dashboard
  - `popup.html` — Toolbar Quick Save popup
  - `background/service-worker.js` — MV3 ES-module background service worker
- After running `npm run build`, reload the extension card in `chrome://extensions/` to pick up changes in Chrome.
- The internal storage key (`bookmarkly_data_v1`) is intentionally preserved so existing users keep their saved bookmarks and settings seamlessly across the Nuvmark rebrand.

---

## Project Structure

```text
nuvmark-chrome-extension/
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.md
│   │   └── feature_request.md
│   └── PULL_REQUEST_TEMPLATE.md
├── public/
│   ├── icons/
│   │   ├── icon16.png
│   │   ├── icon32.png
│   │   ├── icon48.png
│   │   └── icon128.png
│   └── manifest.json
├── src/
│   ├── background/
│   │   └── service-worker.ts
│   ├── components/
│   │   ├── AddBookmarkModal/
│   │   │   └── BookmarkModal.tsx
│   │   ├── AddCategoryModal/
│   │   │   └── CategoryModal.tsx
│   │   ├── BackgroundWaves/
│   │   │   └── BackgroundWaves.tsx
│   │   ├── BookmarkCard/
│   │   │   └── BookmarkCard.tsx
│   │   ├── CategorySection/
│   │   │   └── CategorySection.tsx
│   │   ├── ConfirmDialog/
│   │   │   └── ConfirmDialog.tsx
│   │   ├── DeleteCategoryModal/
│   │   │   └── DeleteCategoryModal.tsx
│   │   ├── Header/
│   │   │   └── Header.tsx
│   │   ├── QuickPopupPreview/
│   │   │   └── PopupPreviewModal.tsx
│   │   ├── Sidebar/
│   │   │   └── Sidebar.tsx
│   │   ├── SortDropdown/
│   │   │   └── SortDropdown.tsx
│   │   └── Toast/
│   │       └── ToastContainer.tsx
│   ├── data/
│   │   └── defaults.ts
│   ├── hooks/
│   │   └── useBookmarklyStore.ts
│   ├── pages/
│   │   ├── Dashboard.tsx
│   │   ├── FilteredView.tsx
│   │   └── Settings.tsx
│   ├── popup/
│   │   ├── PopupApp.tsx
│   │   └── main.tsx
│   ├── services/
│   │   ├── bookmarkService.ts
│   │   ├── categoryService.ts
│   │   ├── faviconService.ts
│   │   ├── metadataService.ts
│   │   └── storageService.ts
│   ├── types/
│   │   ├── chrome.d.ts
│   │   └── index.ts
│   ├── utils/
│   │   ├── icons.tsx
│   │   └── url.ts
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── popup.html
├── README.md
├── tsconfig.json
└── vite.config.ts
```

> `dist/` is generated locally when you run `npm run build` and is excluded from version control by `.gitignore`.

---

## Permissions & Privacy

### Requested Manifest V3 Permissions

| Permission | Why It Is Needed |
| --- | --- |
| `storage` | Saves your bookmarks, categories, theme preferences, and snapshot backups locally inside `chrome.storage.local`. |
| `activeTab` | Reads the URL and title of the current tab when you click the Nuvmark toolbar popup to save a page. |
| `tabs` | Queries the active tab inside the Quick Save popup so the URL and page title can be pre-filled automatically. |

Nuvmark does **not** request the `bookmarks` permission and never reads, alters, or deletes Google Chrome's native bookmarks.

### Data Storage & External Requests

- **Local-only storage** — All bookmarks, categories, tags, visit counts, and settings are stored strictly on your device in `chrome.storage.local` (or `localStorage` when run outside Chrome as a web preview). Nuvmark has no backend server, accounts, analytics, or telemetry.
- **External assets disclosed transparently**:
  - **Favicons for custom bookmarks** — The 18 starter bookmarks use bundled inline SVG logos that work offline. For custom websites you add, Nuvmark requests favicons via Google's favicon service (`https://www.google.com/s2/favicons?domain=<domain>&sz=64`).
  - **Typography** — `index.html` and `popup.html` load the *Plus Jakarta Sans* font stylesheet from Google Fonts (`fonts.googleapis.com` / `fonts.gstatic.com`).

---

## Roadmap

### Completed

- [x] Custom New Tab dashboard with independent fixed-shell scrolling
- [x] Category CRUD, custom icons/colors, safe deletion, and drag-and-drop reordering
- [x] Bookmark CRUD, tags, favorites, archiving, visit tracking, and duplicate URL warnings
- [x] Global search and 7 sorting options
- [x] Light, Dark, and System themes with dashboard density and layout preferences
- [x] Chrome Extension Manifest V3 toolbar popup (`Add Current Page`)
- [x] JSON/HTML export, JSON import, and local snapshot backups
- [x] Rebranding and GitHub release preparation for **Nuvmark**

### Planned

- [ ] Capture and commit project screenshots in `screenshots/`
- [ ] Add a chosen open-source `LICENSE` file
- [ ] Optional cloud backup / cross-device sync
- [ ] Optional native Chrome bookmarks import
- [ ] Command palette & multi-select bulk actions
- [ ] Automated unit and end-to-end tests

---

## Contributing

Contributions, bug reports, and feature suggestions are welcome!

1. Fork the repository: `https://github.com/mdabdulhamidk9/nuvmark-chrome-extension`
2. Create a feature or fix branch:
   ```bash
   git checkout -b feature/your-feature-name
   ```
3. Make your changes and verify everything passes locally:
   ```bash
   npm run lint
   npm run build
   ```
4. Commit your changes with a clear, concise message and open a Pull Request using the repository's PR template.

For bugs or feature ideas, please use the templates in `.github/ISSUE_TEMPLATE/`.

---

## Author & Credits

Created and maintained by **[Abdul Hamid](https://github.com/mdabdulhamidk9)**.

- GitHub: [@mdabdulhamidk9](https://github.com/mdabdulhamidk9)
- Repository: [nuvmark-chrome-extension](https://github.com/mdabdulhamidk9/nuvmark-chrome-extension)

---

## License

> **License not yet specified.** No `LICENSE` file is currently present in this repository. Before redistributing or using this project beyond personal evaluation, please check back once the repository owner adds an explicit license (or open an issue to clarify licensing terms).

---

## Acknowledgements

- [React](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vite.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Lucide Icons](https://lucide.dev/)
- [Google Chrome Extensions (Manifest V3)](https://developer.chrome.com/docs/extensions/)

---

<div align="center">

**Nuvmark — Save • Organize • Access**

Built by [Abdul Hamid](https://github.com/mdabdulhamidk9)

</div>
