# Playbook: desktop application

## Stack
- Electron + React + TypeScript (electron-vite); Tauri only when a small installer matters more than consistency.
- Local data: SQLite or JSON files in the user data folder; secrets in the OS keychain.
- Windows first (NSIS installer), then macOS and Linux if asked.

## What it contains
- Own window chrome or native, chosen by the design; remembers size and position; works in a small window.
- Settings, about, errors in human language; no blank screens while loading.
- Auto-update only if the user has where to publish releases.

## Bar by default
- Own icon, a designed first-run screen, tray or menu integration when the app runs in the background.
- Small motion on state changes, keyboard shortcuts for the main actions, light and dark themes following the system.

## Done when
- The installer installs, the app starts, the main flows work, uninstall is clean.
- Acceptance: Lowie gives the user the installer.

## Assumptions to state (silent mode)
Platforms, where data is stored, whether it auto-updates.
