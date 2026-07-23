# URL Saver (URL Folder Manager)

A lightweight Chrome extension to save, organize, and quickly open URLs grouped by folders — right from your browser toolbar.

## Features

- 📁 **Organize URLs into folders** for easy grouping (work, research, reading list, etc.)
- ➕ **Save the current tab** with a single click
- 🚀 **Quick actions** to open saved URLs (including opening in incognito)
- 🗑️ **Delete URLs / folders** you no longer need
- 💾 **Persistent storage** using Chrome's `storage` API — your data stays with your browser profile

## Installation (Load Unpacked)

1. Clone or download this repository:
   ```bash
   git clone https://github.com/Abhi792002/url-saver.git
   ```
2. Open Chrome and go to `chrome://extensions/`
3. Enable **Developer mode** (toggle in the top-right corner)
4. Click **Load unpacked**
5. Select the cloned `url-saver` folder
6. The extension icon will appear in your toolbar — click it to start saving URLs!

## Usage

1. Click the extension icon in the toolbar to open the popup.
2. Create a new folder (or select an existing one).
3. Save the current tab's URL into a folder.
4. Click any saved URL to open it in a new tab, or use the incognito icon to open it privately.
5. Remove URLs or folders using the delete icon.

## Project Structure

```
url-saver/
├── manifest.json      # Extension manifest (Manifest V3)
├── popup.html         # Popup UI
├── popup.js           # Popup logic (save/open/delete)
├── background.js      # Service worker
├── style.css          # Popup styles
└── icons/             # Extension & UI icons
```

## Permissions

- `storage` — to save your folders and URLs locally
- `tabs` — to read/open URLs in tabs
- `<all_urls>` — host permission required for opening any saved URL

## Tech

- Manifest V3
- Vanilla JavaScript, HTML, and CSS
- Chrome Extensions APIs: `storage`, `tabs`

## License

MIT — feel free to use, modify, and share.

## Author

**Abhi** — [@Abhi792002](https://github.com/Abhi792002)