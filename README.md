![G-Spaces — Your desk, undocked. MT systems engineering project](docs/assets/gspaces-banner.png)

# G-Spaces

**Save every workspace. Restore a different layout for each display setup.**

GNOME Shell 51 · Wayland · v0.5.0 · MIT

[Download v0.5.0 ZIP](https://github.com/Mtolson415/G-Spaces/releases/download/v0.5.0/session-restore%40local.shell-extension.zip) · [Interactive gallery](https://mtolson415.github.io/G-Spaces/) · [Install](#install) · [Report an issue](https://github.com/Mtolson415/G-Spaces/issues)

Save a complete GNOME desktop arrangement for each display setup. A **Workstation** can have Development and Study layouts, and **Mobile** can have its own versions with different windows, positions and workspace counts.

[Download the GNOME 51 extension](https://github.com/Mtolson415/G-Spaces/releases/latest) · [Recovery](RECOVERY.md) · [Privacy](PRIVACY.md) · [Agent integration](AI_INTEGRATION.md)

## Designed for changing desks

Docking and undocking often disrupt the way an activity spans windows and workspaces. G-Spaces maintains a separate saved state for each exact display configuration. The same named activity can therefore preserve a completely different arrangement on a workstation and on a single display, without asking the compositor to change monitor configuration.

[![Independent layouts for two example display setups](docs/diagrams/display-layouts.svg)](WORKFLOWS.md)

| Capability | What G-Spaces does |
| --- | --- |
| Multiple display setups | Detect exact monitor identity and geometry; retain separate named layouts |
| Workspace orchestration | Store workspace count, names, grouping and window placement; reorder or swap live/saved desks |
| Controlled switching | Stabilization timer, proposed switch, cancellation, preview and manual modes |
| Window identity | Match live UUIDs, compatible hints and nearest geometry; automatic W/S/I labels |
| Local launch | Ask installed apps to open missing windows or assigned local documents, when enabled |
| Recovery | Retain up to three prior layout revisions, same-setup position undo, and Review windows |
| Local integration | Optional session-bus interface and stdio MCP client; agent requests await a user click |

G-Spaces restores arrangement, not application memory. It does **not** preserve unsaved edits, terminal commands, browser tab state, passwords or closed process contents.

## Quick start

1. Arrange your windows across all workspaces. Open the grid icon in the top bar, type a name like **Development**, then choose **Save new layout**. The first save creates a setup for the connected displays.
2. Undock, arrange the laptop screen and save **Development** there too. Choose another name for a different activity. Change setup names in **Preferences → Layouts**.
3. Reconnect your displays. After five stable seconds, the menu previews the proposed switch for ten seconds. Choose **Switch now** or **Cancel**. A new display change cancels the old countdown. An unfamiliar setup leaves the session alone.
4. To change a layout, turn off **Lock layout**, choose **Update layout**, then lock it again. The last three revisions are in Preferences. Editing a layout never requires enabling shortcuts.

![Three virtual monitors running the Workstation layout](docs/docked.png)

| Single display | Switch preview |
| --- | --- |
| ![Mobile dropdown](docs/mobile.png) | ![Review the proposed switch](docs/confirm.png) |

## How switching works

[![Display switch lifecycle from detection to validation, application and recovery](docs/diagrams/switch-lifecycle.svg)](ARCHITECTURE.md)

A monitor event invalidates an older pending transition. After the settling interval, the extension chooses a matching destination layout, shows counts, then rechecks the live display identity, lock state and saved revision before applying. If there is no exact setup match, it asks you to save one rather than guessing.

Automatic switching can complete after its countdown; set the switch mode to Preview if you want every automatic proposal to wait for a click. Manual switches and agent requests require confirmation.

## Organize and repair

Open **Organize workspaces** from the G-Spaces menu or Activities. Drag an app to a screen or workspace. Use the arrows to reorder desks, or click ⇄ and choose a destination.

- Click **⊗** to merge into the preceding desk. W1 merges into W2.
- **Shift-click ⊗** requests normal closure. Windows that stay open go to Review. Undo can move surviving windows back but cannot reopen closed documents.
- Choose **Repair layout** to correct the active layout without running a full profile switch.
- Empty desks are released after startup placement by default. GNOME 51 still maintains its own dynamic workspace minimum. G-Spaces leaves the system setting untouched unless you change it in Preferences.

![Workspace organizer with three virtual monitors](docs/organizer.png)

## Arrange workspaces

Choose **Arrange workspaces** in the grid menu to move or swap the current workspace. Undo the last reorder from the same menu. Live moves leave locked layouts intact. Save a new layout or update an unlocked one to keep the change.

![Moving a workspace on three displays](docs/order.png)

In **Preferences → Layouts**, expand an unlocked layout, then **Workspace order**. Drag a row or use the arrows. You can name, insert, duplicate and transfer desks between unlocked layouts in the same setup. Give several desks a shared group name to move them together. Load the edited layout to apply the new order.

**Window assignments** shows automatic labels such as W1S1 (workspace one, leftmost screen) and I2 for a second instance. These labels change when the saved layout changes. The underlying assignment IDs stay private.

For ChatGPT, the extension accepts an exact private conversation URL when exposed as a window title. If unavailable, you can optionally assign a private chat URL in Preferences. Use an ordinary conversation link, never a public share link. The app decides whether to create a separate window. For Spotify, open Mini Player in Spotify if it is missing. The extension distinguishes its role and dimensions from the main window.

## How matching works

[![Window identity and placement, including role and geometry matching](docs/diagrams/window-matching.svg)](ARCHITECTURE.md)

Window assignment labels are display aids, not persistent identifiers. Live UUIDs, private link hints, roles and title hashes are matching signals; nearest geometry handles otherwise identical compatible instances. An app may still choose a single window, open elsewhere or refuse a requested geometry. See [application boundaries](WORKFLOWS.md#application-boundaries).

## Install

Download the extension ZIP from Releases and run in its directory

```sh
gnome-extensions install ./session-restore@local.shell-extension.zip
```

Log out and back in, then run `gnome-extensions enable session-restore@local`. Upgrading uses the same UUID as the original. Back up the directory and state files before using `--force`. A fresh login loads the new code.

## Decisions and controls

- Automatic selection tries the same layout name, then the last selection in the destination setup, then its default. The menu shows the selected layout even if the windows have since moved.
- **Restore layout** offers a full switch, layout only, launch only, preview or a single app. Preview waits for confirmation. **Undo** repositions windows still open on the same display setup. It cannot resurrect a closed process or unsaved data.
- **Review windows** keeps unmatched windows available. A normal close request is opt-in for explicitly trusted apps. Review any unsaved changes yourself. Apps shared across a setup or globally stay open. Excluded apps are skipped.
- **Preferences → Layouts** lets you rename, duplicate, delete, export and import layouts. Expand a layout to see a schematic of up to six workspaces and assign an existing local document path to a saved window. Unlock first. Check app IDs before loading an import.
- **Preferences → Switching** controls timers and default behavior. **Apps** controls exclusions, review and local document launching. **Controls** contains optional shortcuts and agent access. Both start off.

![Layout management in native preferences](docs/prefs.png)

## Architecture & privacy

[![Local GNOME Shell, model, storage, preferences and optional local clients](docs/diagrams/architecture.svg)](ARCHITECTURE.md)

All layout processing takes place in the local desktop session. The extension has no telemetry or network listener. Preferences and the Shell share a private versioned state file with atomic replacement and revision checks. Backups remain sensitive: they may include display identifiers, hashes, optional file paths and private conversation links.

The optional local API is off by default. It can list layouts, preview counts and request a user-confirmed switch; it is not a general command-execution interface. [API](API.md) · [Privacy](PRIVACY.md) · [Security](SECURITY.md)

## Tested scope

GNOME Shell 51.2 on Wayland, using isolated virtual monitors, Calculator and Text Editor. The screenshots show test data. Hardware docks, app-specific session recovery and all GNOME variants are not certified. ChatGPT and Spotify matching were tested with simulated records, not full live application recovery. See [compatibility](COMPATIBILITY.md) and [test evidence & reproduction](TESTING.md).

## Engineering guide

| Document | Read for |
| --- | --- |
| [Architecture](ARCHITECTURE.md) | GNOME signals, layout model, state lifecycle, restoration and matching |
| [Workflows](WORKFLOWS.md) | Setup and activity examples, switch modes, workspace organization and app limits |
| [Compatibility](COMPATIBILITY.md) | Supported GNOME release, display identity and compositor/application constraints |
| [Testing](TESTING.md) | Release evidence, pure checks and the isolated Wayland test |
| [Recovery](RECOVERY.md) | Undo, prior revisions, backup and rollback |
| [Privacy](PRIVACY.md) / [Security](SECURITY.md) | Local records, exported fields and safe permissions |
| [Agent integration](AI_INTEGRATION.md) / [API](API.md) | Optional session-bus and stdio request workflow |
| [Contributing](CONTRIBUTING.md) / [Roadmap](ROADMAP.md) | Development and future work |

Based on [Ruisi Lu's Session Restore](https://github.com/Ruisi-Lu/session-restore), MIT licensed. [Architecture](ARCHITECTURE.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Roadmap](ROADMAP.md) · [Changes](CHANGELOG.md)

---

**Michael Tolson** · [GitHub](https://github.com/Mtolson415) · [Portfolio](https://miketolson.com/) · [LinkedIn](https://www.linkedin.com/in/tolsonm)
