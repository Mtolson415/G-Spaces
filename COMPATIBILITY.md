# Compatibility

- Targets GNOME 51. Empty desks are held briefly for placement unless preservation is enabled. GNOME 51 dynamic mode keeps at least two workspaces. GNOME can add a trailing empty workspace. Fixed workspace counts follow the GNOME limit of 36. A review desk may add one temporary workspace. GNOME's primary-only workspace policy may keep secondary windows visible regardless of pinning.
- Saved UUIDs track live windows. After logout the matcher tries title hashes and unique app matches. Browser tabs and terminal commands are app-managed. Ambiguous windows can require manual rearrangement. A stopped app normally launches once. Assign a local document explicitly for supporting apps. No general API guarantees detection of unsaved work.
- Monitor matching uses exact connector, product, serial, logical geometry, primary and scale. A different port or mode may require saving another setup. The extension does not reconfigure monitors. Application size constraints and Wayland placement can affect final geometry.
- Shortcut checks cover known GNOME bindings plus registration failures. Apps may have private shortcuts. Clear individual fields to unassign.
- An automatic switch may be interrupted by a lock or display event. Review results after waking. Undo is limited to the same hardware configuration and surviving windows.

Version 0.3 uses nearest geometry for otherwise indistinguishable clones. This is a placement heuristic, not proof of content. Spotify Mini Player detection uses role or compact dimensions. Its opening is controlled by Spotify. An exact ChatGPT conversation URL can be used when available. Launch requests are serialized while waiting for new windows. If ChatGPT reuses a window, the remaining requests may not run. Existing chats are not navigated away. Native workspace reordering follows GNOME's multi-monitor policy. Use workspaces on all displays to move the full set.


## Evidence boundary

The v0.3.0 release targets GNOME Shell 51 and reports native workspace movement and undo on GNOME 51.2 with virtual monitors. ChatGPT and Spotify matching were tested using simulated records. No physical-dock, broad GNOME release or app-specific session-recovery certification is claimed. See [Testing](TESTING.md) for the scripts, documented evidence and unresolved tests.
