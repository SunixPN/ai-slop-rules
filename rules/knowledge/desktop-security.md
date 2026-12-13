# Desktop applications: Electron security and Tauri capabilities
applies_to: Electron and Tauri v2 packaged desktop applications
verified: imported 2026-12-11
sources: https://www.electronjs.org/docs/latest/tutorial/security ; https://v2.tauri.app/security/capabilities/

## Electron
- List IPC operations with argument schema, allowed sending frame and expected result. The preload bridge exposes purpose-specific functions through `contextBridge`. Keep raw Electron objects and arbitrary channel dispatch out of the renderer API.
- Validate the sending frame against the expected application origin and window, then validate the argument schema in main. Reject unrecognized operations and out-of-scope paths.
- Use a restrictive CSP in packaged windows. Prefer a registered local protocol for packaged pages. Require HTTPS for trusted remote content and keep isolation, sandboxing and web security enabled.
- Allowlist parsed navigation and external destinations. Deny new windows and permissions unless an explicit app feature requires them.
- Track a supported Electron release. Review unused fuses along with package and updater requirements. Confirm the installed version's options before changing a fuse.

## Tauri v2
- Define capabilities for the required window labels and platforms. Grant individual permissions and narrow path scopes. Audit overlapping capabilities because grants combine.
- Keep remote WebViews outside the privileged bridge by default. Check command registration and permissions in addition to validating arguments and paths inside Rust commands.

## Packaged verification
- Launch the installer on each supported OS. Inspect effective renderer settings, CSP and the exposed bridge in the packaged build.
- Verify invalid argument, unexpected sender, navigation and permission requests are rejected. Use the project's own isolated fixtures.
- Check offline startup, versioned data migration and data survival across an update if supported. Check package signing, notarization and updater settings against release-target documentation.
