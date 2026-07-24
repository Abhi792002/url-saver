# URL Saver

A lightweight, intuitive Chrome extension to save, organize, and quickly open URLs grouped by folders — right from your browser toolbar.

## ✨ Features

- 🚀 **One-Click Save Current Tab** — no more copy-pasting URLs. Just click the extension, hit "Save Current Tab", pick a folder, and you're done.
- 🔍 **Instant Search** — quickly filter across all folders and links by name or URL, with match highlighting.
- 📁 **Folder Organization** — group your URLs into custom folders (work, research, reading list, etc.) with collapsible sections and link counts.
- 🌐 **Auto Favicons** — each saved link shows its site favicon for quick visual recognition.
- ⚡ **Quick Actions per Link** — open in tab, open in incognito, copy URL, or delete, all inline on hover.
- 🗑️ **Safe Delete** — confirmation dialog prevents accidental deletion of folders/links.
- 💬 **Toast notifications** — subtle feedback for every action ("Saved to Work", "Link deleted", etc.).
- ⌨️ **Keyboard shortcuts** — press **Enter** to add folders / save links, **Esc** to close dialogs or clear search.
- 💾 **Persistent storage** — uses Chrome's `storage` API, tied to your browser profile.

## 📸 Screens

- **Main view** — quick-save button, search bar, list of folders with expandable link lists
- **Save flow** — favicon preview, editable label, folder picker (or create new inline)
- **Search** — type to filter; matches are highlighted in yellow
- **Delete** — subtle in-app confirm dialog (no more `alert()`)

## 🔧 Installation (Load Unpacked)

1. Clone this repository:
   ```bash
   git clone https://github.com/Abhi792002/url-saver.git
   ```
2. Open Chrome and go to `chrome://extensions/`
3. Enable **Developer mode** (top-right toggle)
4. Click **Load unpacked**
5. Select the cloned `url-saver` folder
6. Pin the extension icon to your toolbar — you're ready to save URLs!

## 📖 Usage

### Save the current tab (fastest way)
1. Click the extension icon.
2. Click **＋ Save Current Tab**.
3. Edit the label if you want, pick a folder from the dropdown (or select **➕ New folder…**).
4. Click **Save**. Done!

### Manual add
Inside any folder, click the `＋` icon to add a link with a custom label + URL.

### Search
Type in the search bar — folders and links filter in real time. Matches are highlighted.

### Manage
- Click a folder header to expand/collapse.
- Hover a link to reveal actions: 🌐 open, 🕵️ incognito, ⧉ copy URL, 🗑 delete.
- Click a link row anywhere (except icons) to open it in a new tab.

## 🗂️ Project Structure

```
url-saver/
├── manifest.json      # Extension manifest (Manifest V3)
├── popup.html         # Popup UI structure
├── popup.js           # All UI logic (save, search, render, etc.)
├── background.js      # Service worker (minimal)
├── style.css          # Popup styles
└── icons/             # Extension & UI icons
```

## 🔐 Permissions

- `storage` — to save folders and URLs locally
- `tabs` — to read the current tab (for "Save Current Tab") and open saved links
- `<all_urls>` — host permission required to open any saved URL

## 🛠️ Tech

- Manifest V3
- Vanilla JavaScript, HTML, CSS (no frameworks, no dependencies)
- Chrome Extensions APIs: `storage`, `tabs`, `windows`

## 📜 License

MIT — feel free to use, modify, and share.

## 👤 Author

**Abhi** — [@Abhi792002](https://github.com/Abhi792002)