# G-Spaces architecture

G-Spaces is a GNOME Shell extension that saves named arrangements of existing application windows and workspace state, keyed by exact monitor configuration. It delegates window and workspace operations to Mutter rather than implementing its own compositor or attempting to capture application sessions.

![Local architecture](docs/diagrams/architecture.svg)

## Responsibilities

| Component | Role |
| --- | --- |
| [extension.js](extension.js) | GNOME Shell lifecycle; top-bar UI; monitor-change stabilization; switch proposal, revalidation, placement, Review and undo |
| [preferences.js](preferences.js), [prefs.js](prefs.js) | GTK4/Libadwaita preferences in a separate process; layout editing, schematic previews, control toggles |
| [model.js](model.js) | Destination selection, migration, matching, input validation, revision history |
| [layout.js](layout.js) | Automatic labels, private link validation, compatibility and distance scoring, workspace permutations |
| [store.js](store.js) | Private versioned XDG state, atomic replacement with entity tags, legacy-state migration |
| [options.js](options.js), [GSettings schema](schemas/org.gnome.shell.extensions.session-restore-profiles.gschema.xml) | Feature settings, timers and optional keyboard controls |
| [agent.js](agent.js), [CLI/MCP helper](tools/session-profiles) | Optional same-session bus API for list, preview and user-confirmed request; no network endpoint |

## State model

![Independent layouts](docs/diagrams/display-layouts.svg)

Each monitor key is a JSON representation of sorted logical monitors including connector/product/serial identity, position, size, primary status and scale. An exact key identifies a setup. A setup groups named layouts, a last selection and a default. A layout holds its own ID, lock, named workspace count, groups, active desk, and captured window records (app ID, workspace, screen, rectangle and window flags), plus up to three earlier explicit revisions.

Window IDs are internal, distinct from displayed labels. Periodic snapshots and the pre-switch undo record are stored separately from layout revisions. A saved layout is only changed explicitly when unlocked. The working layout count excludes the holding desk used for Review; GNOME manages dynamic empty workspaces.

The store is a versioned JSON file in the user's XDG state directory. Atomic replace uses the last entity tag; an edit conflict requires reloading rather than silently overwriting another process's changes. State is not encrypted. Legacy state files are read for migration. See [Recovery](RECOVERY.md) and [Privacy](PRIVACY.md).

## Monitor transition

![Switch lifecycle](docs/diagrams/switch-lifecycle.svg)

1. A monitors-changed signal cancels previous proposals and placing watchers.
2. The settling timer waits (default five seconds). Locked sessions defer the change; additional monitor signals restart the timer.
3. The extension reloads state and computes the exact destination key. Selection tries the same name as the current activity, the destination's last layout, then its default. An unfamiliar configuration prompts the user to save a layout.
4. The plan compares saved windows and live windows, identifying match pairs, stopped apps and review candidates. Preview counts are estimates. Automatic full/layout/launch actions run after their countdown (default ten seconds); automatic Preview, manual selections and agent requests await consent.
5. Before execution the extension rechecks the display key, session lock, stabilization status and saved entity tag. It saves an undo snapshot and applies requested placement. A mismatch returns to selection rather than applying a stale plan.
6. An incomplete restore stays recoverable where possible; the user can inspect Review and undo surviving windows on the same setup.

Restoration at login follows the startup option and uses a selected layout or periodic snapshot when present; it is distinct from the automatic monitor-switch countdown.

## Window matching

![Window matching and placement](docs/diagrams/window-matching.svg)

Matching requires compatible application IDs, Spotify player role/dimensions where applicable, and non-conflicting private chat URL hints. It attempts unique matches in order: exact live ID, private link, role, title hash (except Spotify), and unique compatible app. Remaining candidates are sorted by screen mismatch, workspace difference, frame position and size. Nearest geometry is a heuristic, not proof that an application window contains the expected document/conversation.

The extension applies workspace and monitor placement, rectangle, fullscreen/maximized state and visibility/stacking flags subject to Mutter and application constraints. Missing apps may be launched when enabled; unsupported or unmatched windows are reported or kept accessible. It does not introspect or checkpoint application memory. Native workspace reordering uses Mutter workspace objects; saved permutations adjust names, groups, active workspace and window workspace references while retaining IDs.

## Optional automation boundary

The local API is disabled by default. When enabled, clients on the desktop session bus may query layout IDs/names and estimated counts, or request a switch. The user must confirm in GNOME. Requests are blocked while locked or settling, and agent-triggered restores do not automatically close applications or reopen private chat links. The API does not authenticate a specific model identity, run commands, return paths/title hashes/private links, or expose raw state. See [API](API.md) and [Security](SECURITY.md).

[Workflows](WORKFLOWS.md) · [Testing](TESTING.md) · [Compatibility](COMPATIBILITY.md)
