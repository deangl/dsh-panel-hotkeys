# dsh-panel-hotkeys

Global Enter/Esc for DeepSeek Harness interaction panels: confirm with Enter, cancel with Esc, **even when focus is outside the panel**.

DSH ships region-scoped shortcuts, so its own Enter/Esc only fire while focus sits inside the approval card. This bundle adds a document-level listener so the same two keys work from anywhere on the page.

| Panel | Enter | Esc |
| --- | --- | --- |
| Approval (`[data-approval-key]`) | Allow | Reject |
| Question (`[data-question-key]`) | Submit (footer, last button) | Close (header, last button) |
| Plan review (`[data-plan-review-key]`) | Approve | Decline |

## Behavior

- Acts only when a panel is visible and focus is outside it; with focus inside, the panel's own handler answers and this bundle stays out of the way (no double answers).
- Ignored while typing (input, textarea, select, contenteditable), while Ctrl/Alt/Shift/Meta is held, during IME composition, on key repeat, and for Enter pressed on a button or link.
- Clicking the panel's real buttons means keyboard and pointer share the harness's own pending-request lock.

## Install

Local directory (development):

```text
plugin_manager install_bundle  target: <this directory>
```

Or in the Harness UI: **Plugins** > **Add plugin** and pick this directory. Refresh the page afterwards: the client bundle is loaded by the browser.

Requires DSH `>=0.3.0-rc.1 <0.4.0-0`.

## Verify

1. Switch the permission preset to `workspace-write` (approval policy `ask`).
2. Ask the agent to write a file outside the workspace; the approval panel appears.
3. Without clicking the panel, press Enter: the action is allowed. Repeat and press Esc: the action is rejected.

## Limits

- Enter clicks the panel's right-most action button. If a future panel adds a third action (for example "always allow"), Enter would press that one.
- Panel anchors (`data-*-key`) are the harness's generic anchors; a panel that stops emitting them is silently ignored rather than guessed at.

## Layout

- `client.js` browser half: the keydown listener.
- `index.js` host half: intentionally empty, so the Cordis loader can load the package.
- `cordis.patch.yml` inserts the `dsh-panel-hotkeys` row.
- `locale/*.json` plugin list title and description; `icon.svg` icon.
