# URL Saver + JSON Viewer

A lightweight, intuitive Chrome extension that packs **two developer utilities** into one popup:

1. 📁 **URL Saver** — save, organize, and quickly open URLs grouped by folders.
2. `{ }` **JSON Viewer** — paste raw or stringified JSON and explore it in a searchable, collapsible tree.

Switch between them with a single click via the top tab bar.

## ✨ URL Saver Features

- 🚀 **One-Click Save Current Tab** — no more copy-pasting URLs. Just click the extension, hit "Save Current Tab", pick a folder, and you're done.
- 🔍 **Instant Search** — quickly filter across all folders and links by name or URL, with match highlighting.
- 📁 **Folder Organization** — group your URLs into custom folders (work, research, reading list, etc.) with collapsible sections and link counts.
- 🌐 **Auto Favicons** — each saved link shows its site favicon for quick visual recognition.
- ⚡ **Quick Actions per Link** — open in tab, open in incognito, copy URL, or delete, all inline on hover.
- 🗑️ **Safe Delete** — confirmation dialog prevents accidental deletion of folders/links.
- 💬 **Toast notifications** — subtle feedback for every action ("Saved to Work", "Link deleted", etc.).
- ⌨️ **Keyboard shortcuts** — press **Enter** to add folders / save links, **Esc** to close dialogs or clear search.
- 💾 **Persistent storage** — uses Chrome's `storage` API, tied to your browser profile.

## 🧩 JSON Viewer Features

- 📥 **Accepts anything** — paste raw JSON *or* stringified JSON (with escaped quotes like `"{\"a\":1}"`). Multi-level stringified JSON is auto un-escaped (up to 3 levels).
- 🌲 **Collapsible tree view** — click any object/array to fold it. Collapsed nodes show a count preview (`▸ { 5 keys }` / `▸ [ 12 items ]`).
- 🎨 **Syntax highlighting** — keys, strings, numbers, booleans and nulls are color-coded.
- 🔍 **Search keys & values** — instant match highlighting with `current/total` counter and **↑ ↓** buttons (or **Enter / Shift+Enter**) to jump between matches. Ancestor nodes auto-expand so every hit is visible.
- 🧰 **Toolbar** — **Format** (pretty-print), **Minify**, **Copy** (formatted JSON), **Clear**.
- 🔃 **Expand All / Collapse All** — one click.
- ⧉ **Copy any value** — hover any leaf node to reveal a copy button.
- ✅ **Live validation** — a status bar shows `Valid JSON • object with 4 keys • 12 total` or a precise error message.
- 💾 **Remembers your input** — the last pasted JSON and last active tab are restored when you reopen the popup.

## 📸 Screens

- **Main view** — quick-save button, search bar, list of folders with expandable link lists
- **Save flow** — favicon preview, editable label, folder picker (or create new inline)
- **Search** — type to filter; matches are highlighted in yellow
- **Delete** — subtle in-app confirm dialog (no more `alert()`)

## 🔧 Installation (Load Unpacked in Chrome)

Since this extension isn't published on the Chrome Web Store yet, you'll install it as an "unpacked extension" using Chrome's developer mode. Takes ~2 minutes.

### Prerequisites
- **Google Chrome** (or any Chromium-based browser: Brave, Edge, Arc, etc.)
- **Git** installed on your machine — [download here](https://git-scm.com/downloads) *(optional — you can also download the ZIP)*

### Step-by-step

1. **Clone the repository** into any folder on your machine:
   ```bash
   git clone https://github.com/Abhi792002/url-saver.git
   ```
   > 💡 No Git? On the GitHub page click **Code ▾ → Download ZIP**, then extract it.

2. **Note the folder path** — you'll need it in step 5. Example:
   ```
   /Users/you/Desktop/url-saver
   ```
   The folder must directly contain **`manifest.json`** — that's the file Chrome looks for.

3. **Open Chrome's extensions page.** In a new tab, paste this URL and press Enter:
   ```
   chrome://extensions/
   ```

4. **Enable Developer mode.** Flip the toggle in the top-right of the page. Three new buttons will appear: **Load unpacked**, **Pack extension**, **Update**.

5. **Click "Load unpacked"** and select the folder from step 2 (the folder that *contains* `manifest.json`, not a parent folder).

6. A new card labeled **URL Saver** will appear. Make sure its toggle is **On**.

7. **Pin it to the toolbar** for one-click access:
   - Click the puzzle-piece icon 🧩 in Chrome's toolbar
   - Find **URL Saver** in the list
   - Click the pin icon 📌 next to it

8. Click the pinned icon — the popup opens with two tabs: **📁 URL Saver** and **`{ }` JSON Viewer**. 🎉

### 🔄 Updating to a newer version

When new commits are pushed to the repo:

```bash
cd url-saver
git pull
```

Then go back to `chrome://extensions/` and click the **↻ reload** icon on the *URL Saver* card (or click **Update** at the top of the page). No re-install needed.

### 🧯 Troubleshooting

| Problem | Fix |
|---------|-----|
| *"Manifest file is missing or unreadable"* | You selected the wrong folder. Pick the one that directly contains `manifest.json`. |
| Popup shows a blank screen | Right-click the extension icon → **Inspect popup** → open the Console tab and check for errors. |
| Icon not visible in the toolbar | Click the 🧩 puzzle-piece icon and pin *URL Saver*. |
| Data disappears in Incognito | `chrome.storage.local` is tied to your Chrome profile. Enable **"Allow in Incognito"** on the extension's card if you want to use it there. |
| Extension broke after `git pull` | Click **↻ reload** on the extension card in `chrome://extensions/`. |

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

### JSON Viewer
1. Click the **`{ }` JSON Viewer** tab at the top.
2. Paste any JSON — raw (`{"a":1}`) or stringified (`"{\"a\":1}"`) — the parser auto-detects and un-escapes as needed.
3. Explore the tree:
   - Click any object/array row to collapse or expand it.
   - Use **＋ Expand all** / **− Collapse all** for the whole tree.
   - Hover any value to reveal a **⧉ Copy value** button.
4. Use the search bar to find keys or values. Press **Enter** for next match, **Shift+Enter** for previous, or use the **↑ ↓** buttons.
5. Use the toolbar to **Format**, **Minify**, **Copy**, or **Clear** the JSON.

Your last input and active tab are remembered when you reopen the popup.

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