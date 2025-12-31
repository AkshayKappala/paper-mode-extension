# Paper Mode

Lightweight Chrome extension that applies a subtle paper texture and warm color tint to webpages for comfortable reading.

---



## What it does

Paper Mode adds a subtle paper texture and an adjustable warm tint to webpages to improve reading comfort.

**Features**
- Toggle on/off
- Adjustable grain (0–100)
- Adjustable color temperature (Kelvin)
- Persisted via `chrome.storage.local`

---

## Project Architecture 🏛

### High level
- `popup.html` + `popup.js` — UI controls and persistence
- `content.js` — injected script that creates SVG filter and overlays then applies visual changes
- `manifest.json` — extension metadata and permissions
- `styles.css` — overlay styles

### Data flow
1. User updates settings in the popup → saved to `chrome.storage.local`.
2. Popup sends message `updateSettings` to active tab.
3. Content script receives message and runs `updateSettings(settings)` to apply overlays.

---

## Setup & Installation ⚙️

### Prerequisites
- Chrome or Chromium-based browser (Manifest V3 support)

### Quick start — Load unpacked (Windows)
1. Open Chrome and go to `chrome://extensions`
2. Enable **Developer mode**
3. Click **Load unpacked** and choose the `paper-mode-extension` folder

No build step required — this is ready to use locally.



---

## Code Organization 📁

Top-level files:
```
paper-mode-extension/
├─ content.js
├─ manifest.json
├─ popup.html
├─ popup.js
├─ styles.css
└─ icons/
```

Key snippets from repository:

- `manifest.json` (core fields):
```json
{
  "manifest_version": 3,
  "name": "Paper Mode",
  "version": "1.5",
  "description": "Applies a customizable paper-like texture and warm tone to webpages for a better reading experience.",
  "permissions": ["storage", "activeTab", "scripting"],
  "action": { "default_popup": "popup.html" }
}
```

- `popup.js`: save settings & notify tab (simplified):
```javascript
function saveAndNotify() {
  const settings = { enabled: elements.enabled.checked, grain: parseInt(elements.grain.value), temperature: getKelvin() };
  chrome.storage.local.set(settings);
  chrome.tabs.query({ active: true, currentWindow: true }, function(tabs) {
    if (tabs[0]) {
      chrome.tabs.sendMessage(tabs[0].id, { action: 'updateSettings', settings }).catch(() => {
        chrome.scripting.executeScript({ target: { tabId: tabs[0].id }, files: ['content.js'] })
          .then(() => chrome.tabs.sendMessage(tabs[0].id, { action: 'updateSettings', settings }));
      });
    }
  });
}
```

- `content.js`: `kelvinToRGB` & `updateSettings` entry points:
```javascript
function kelvinToRGB(kelvin) {
  // returns { r,g,b } clamped to 0..255
}

function updateSettings(settings) {
  injectFilter(); injectOverlays();
  // apply overlays and tint based on settings.enabled, settings.grain, settings.temperature
}
```

---

## Core concepts

Stored settings:
```json
{ "enabled": true, "grain": 40, "temperature": 4500 }
```

Injected elements: `#paper-noise-filter`, `#paper-mode-overlay`, `#paper-mode-temp-overlay`

---

## Development

No build step. Edit files and reload the unpacked extension to test:

1. Load unpacked in `chrome://extensions`
2. Open a page, toggle the extension, and check DevTools console for errors.

---

## Common Tasks & Examples 🔁

- Reset controls: click the reset icon next to each slider in the popup UI.
- Manually re-inject the content script from console or background when debugging:
```javascript
chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
  chrome.scripting.executeScript({ target: { tabId: tabs[0].id }, files: ['content.js'] });
});
```

- Manually set settings (in DevTools):
```javascript
chrome.storage.local.set({ enabled: true, grain: 60, temperature: 4000 });
chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
  chrome.tabs.sendMessage(tabs[0].id, { action: 'updateSettings', settings: { enabled: true, grain: 60, temperature: 4000 }});
});
```

Best practices:
- Keep overlays `pointer-events: none` so the page stays interactive.
- Use `chrome.storage.local` for simple persistent preferences.

---

## Troubleshooting 🛠

- Toggle has no effect: confirm `content.js` is injected and check DevTools console for errors.
- If `sendMessage` fails, popup attempts to inject `content.js` via `chrome.scripting.executeScript`.

---

## Contact & Contributing 📬

Found an issue or want to contribute? Please open an issue describing:
- Steps to reproduce
- Browser & OS
- Screenshots or console logs (if relevant)

Contributions: fork → branch → pull request. Keep PRs focused and include short manual test steps.


