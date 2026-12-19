# Playbook: desktop application

## Sprint plan
- Prove one packaged flow, then add settings, persistence and target installers.

## Architecture rules
- Electron + React + TypeScript (electron-vite); Tauri only when a small installer matters more than consistency.
- Local data: SQLite or JSON files in the user data folder; secrets in the OS keychain.
- Windows first (NSIS installer), then macOS and Linux if asked.
- Read `knowledge/desktop-security.md` before designing IPC or packaging.
- Electron renderers use `contextIsolation: true`, `sandbox: true`, `nodeIntegration: false`, and a restrictive CSP. Keep `webSecurity` enabled.
- Expose a narrow preload bridge. Validate every IPC sender and payload. Tauri capabilities are scoped by window and permission.

## What it contains
- Own window chrome or native, chosen by the design; remembers size and position; works in a small window.
- Settings, about, errors in human language; no blank screens while loading.
- Auto-update only if the user has where to publish releases.

## Bar by default
- [desktop-shell] Own icon, a designed first-run screen, tray or menu integration when the app runs in the background.
- [desktop-experience] Small motion on state changes, keyboard shortcuts for the main actions, light and dark themes following the system.

## Pitfalls
- Test packaged paths and updates separately from dev mode.

## Done Criteria
- The installer installs, the app starts, the main flows work, uninstall is clean.
- Verify security settings and command rejection in the packaged app. Check data persistence and the update path when updates are in scope.
- Acceptance: Ailee gives the user the installer.

## Assumptions to state (silent mode)
Platforms, where data is stored, whether it auto-updates.
