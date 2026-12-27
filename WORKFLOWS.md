# Workflows

## Save an activity for more than one desk

![Independent display layouts](docs/diagrams/display-layouts.svg)

Imagine a Development activity using four workspaces across three screens, and a mobile version using six workspaces on a single screen. These are synthetic examples, not required monitor counts.

1. Arrange the workstation as desired. In the top-bar grid menu enter **Development**, choose **Save new layout**, and give the setup a clear name in Preferences.
2. Move to the single display. Arrange windows for that desk and save a separate **Development** layout. Name the setup Mobile.
3. Save other activities, such as Study, independently for each setup. Layouts on one display key never overwrite layouts on another.
4. Reconnect. When the display changes settle, G-Spaces proposes the corresponding named activity using the destination's own saved arrangement. If no matching name is available, it chooses the last selected or default layout for that setup.

If ports, scale or resolution change, exact setup identity can differ. Save another configuration rather than assuming G-Spaces will map arbitrary monitor layouts.

## Control each restore

| Action | Intended effect |
| --- | --- |
| Full | Reposition matched windows, restore workspace arrangement and launch missing apps when enabled; review extras and optionally request closure of explicitly trusted apps |
| Layout only | Reposition and arrange existing windows; do not launch missing apps |
| Launch only | Open missing apps or assigned documents when enabled, without moving matches |
| Preview | Inspect counts and wait for confirmation before the full switch |
| Single app | Filter the selected layout to one application's saved windows |
| Undo | Reposition surviving windows with the prior same-setup snapshot; does not recover closed processes |

Set **Preferences → Switching** to choose defaults, timers or Preview. Disabling auto switching leaves manual restoration available. Closing trusted apps is off by default and can still lose work if the app does not prompt. Excluded apps are skipped. Global/shared apps are exempt from extra-window review.

## Organize workspaces

- Use **Arrange workspaces** from the top bar to move or swap a live desk and undo the most recent reorder. These changes do not rewrite locked saved layouts.
- Unlock a saved layout in **Preferences → Layouts** to drag, move, insert, duplicate or transfer desks between unlocked layouts in the same setup. Assign groups to move named desks together.
- Apply the edited layout to see the saved order, or explicitly update an unlocked layout with a changed live arrangement. The last three explicit revisions can be restored.
- Assignment labels such as W1S1 and W1S1I2 show workspace, physical screen order and repeated instance. No label is used as the underlying private ID.

## Application boundaries

![Window matching](docs/diagrams/window-matching.svg)

| Example | Supported hint | Important limit |
| --- | --- | --- |
| Multiple windows of same app | Live UUID, unique role or title hash, nearest compatible geometry | Placement heuristic; no proof of specific window contents |
| ChatGPT desktop app | Exact private conversation URL exposed as title or optional private URL assignment | App decides whether it launches a separate window; requests are serialized while awaiting matching windows, and reuse can prevent subsequent requests. Existing chats are not navigated away. Never store a public share link in place of a private conversation URL. |
| Spotify | Mini Player role or compact frame dimensions | Open Mini Player from Spotify when absent; G-Spaces can then apply saved placement. It does not control playback or guarantee reopening the player. |
| Editor | Optional local document assignment when app supports it | An existing file can be opened, but unsaved contents are not recovered |
| Browser / terminal | Desktop app and window geometry | Tabs, histories, commands, process state and session restore belong to the app |

ChatGPT/Spotify record matching was tested synthetically; live recovery varies with application behavior. See [Compatibility](COMPATIBILITY.md).

## Safe first-use checklist

1. Work with disposable windows while learning the behavior.
2. Save a layout, change a window's position, and preview a restore.
3. Verify cancellation and undo on the same setup; check Review for extras.
4. Leave automatic app closure and local agent access disabled unless you need them.
5. Back up local state privately before importing or upgrading. Inspect import app IDs and workspace names. Exports still contain app IDs, positions and workspace names.

[Install](README.md#install) · [Recovery](RECOVERY.md) · [Privacy](PRIVACY.md)
