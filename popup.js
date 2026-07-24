// popup.js — URL Saver
document.addEventListener('DOMContentLoaded', () => {
  const foldersDiv = document.getElementById('folders');
  const emptyState = document.getElementById('emptyState');
  const folderNameInput = document.getElementById('folderName');
  const addFolderBtn = document.getElementById('addFolderBtn');
  const searchInput = document.getElementById('searchInput');
  const clearSearchBtn = document.getElementById('clearSearchBtn');
  const saveCurrentBtn = document.getElementById('saveCurrentBtn');
  const saveForm = document.getElementById('saveForm');
  const saveLabel = document.getElementById('saveLabel');
  const saveUrlEl = document.getElementById('saveUrl');
  const savePreviewFavicon = document.getElementById('savePreviewFavicon');
  const saveFolderSelect = document.getElementById('saveFolderSelect');
  const saveNewFolder = document.getElementById('saveNewFolder');
  const saveConfirmBtn = document.getElementById('saveConfirmBtn');
  const saveCancelBtn = document.getElementById('saveCancelBtn');
  const toast = document.getElementById('toast');
  const confirmOverlay = document.getElementById('confirmOverlay');
  const confirmMessage = document.getElementById('confirmMessage');
  const confirmYes = document.getElementById('confirmYes');
  const confirmNo = document.getElementById('confirmNo');

  let currentTabInfo = null;
  const collapsedFolders = {};
  let searchQuery = '';

  const getData = (cb) => chrome.storage.local.get(['urlData'], (r) => cb(r.urlData || {}));
  const setData = (data, cb) => chrome.storage.local.set({ urlData: data }, cb || (() => {}));

  const faviconUrl = (url) => {
    try { const u = new URL(url); return `https://www.google.com/s2/favicons?domain=${u.hostname}&sz=32`; }
    catch { return 'icons/www.png'; }
  };

  const showToast = (msg) => {
    toast.textContent = msg;
    toast.classList.remove('hidden');
    void toast.offsetWidth;
    toast.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.classList.add('hidden'), 300);
    }, 1800);
  };

  const showConfirm = (message) => new Promise((resolve) => {
    confirmMessage.textContent = message;
    confirmOverlay.classList.remove('hidden');
    const cleanup = (val) => {
      confirmOverlay.classList.add('hidden');
      confirmYes.removeEventListener('click', onYes);
      confirmNo.removeEventListener('click', onNo);
      confirmOverlay.removeEventListener('click', onOverlay);
      resolve(val);
    };
    const onYes = () => cleanup(true);
    const onNo = () => cleanup(false);
    const onOverlay = (e) => { if (e.target === confirmOverlay) cleanup(false); };
    confirmYes.addEventListener('click', onYes);
    confirmNo.addEventListener('click', onNo);
    confirmOverlay.addEventListener('click', onOverlay);
  });

  const createIcon = (src, alt, onClick) => {
    const img = document.createElement('img');
    img.src = src; img.alt = alt; img.title = alt;
    img.className = 'icon-btn';
    img.addEventListener('click', (e) => { e.stopPropagation(); onClick(e); });
    return img;
  };

  const createTextIcon = (text, title, extra, onClick) => {
    const b = document.createElement('button');
    b.textContent = text; b.title = title;
    b.className = 'icon-btn text-icon ' + (extra || '');
    b.addEventListener('click', (e) => { e.stopPropagation(); onClick(e); });
    return b;
  };

  const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));

  const highlight = (text, query) => {
    if (!query) return escapeHtml(text);
    const q = query.toLowerCase();
    const src = String(text);
    const lower = src.toLowerCase();
    let out = ''; let i = 0;
    while (i < src.length) {
      const idx = lower.indexOf(q, i);
      if (idx === -1) { out += escapeHtml(src.slice(i)); break; }
      out += escapeHtml(src.slice(i, idx));
      out += '<mark>' + escapeHtml(src.slice(idx, idx + q.length)) + '</mark>';
      i = idx + q.length;
    }
    return out;
  };

  const shortUrl = (url) => {
    try {
      const u = new URL(url);
      return u.hostname.replace(/^www\./, '') + (u.pathname !== '/' ? u.pathname : '');
    } catch { return url; }
  };

  const refreshFolderSelect = () => {
    getData((data) => {
      const folders = Object.keys(data);
      saveFolderSelect.innerHTML = '';
      folders.forEach((f) => {
        const opt = document.createElement('option');
        opt.value = f; opt.textContent = f;
        saveFolderSelect.appendChild(opt);
      });
      const newOpt = document.createElement('option');
      newOpt.value = '__new__';
      newOpt.textContent = '➕ New folder…';
      saveFolderSelect.appendChild(newOpt);
    });
  };

  const openSaveForm = () => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs && tabs[0];
      if (!tab || !tab.url) { showToast('Cannot read current tab'); return; }
      currentTabInfo = { url: tab.url, title: tab.title || tab.url };
      saveLabel.value = currentTabInfo.title;
      saveUrlEl.textContent = shortUrl(currentTabInfo.url);
      saveUrlEl.title = currentTabInfo.url;
      savePreviewFavicon.src = faviconUrl(currentTabInfo.url);
      savePreviewFavicon.onerror = () => { savePreviewFavicon.src = 'icons/www.png'; };
      refreshFolderSelect();
      saveNewFolder.classList.add('hidden');
      saveNewFolder.value = '';
      saveForm.classList.remove('hidden');
      saveCurrentBtn.classList.add('hidden');
      setTimeout(() => saveLabel.focus(), 50);
    });
  };

  const closeSaveForm = () => {
    saveForm.classList.add('hidden');
    saveCurrentBtn.classList.remove('hidden');
    currentTabInfo = null;
  };

  const doSaveCurrent = () => {
    if (!currentTabInfo) return;
    const label = saveLabel.value.trim() || currentTabInfo.title;
    let folder = saveFolderSelect.value;
    if (folder === '__new__') {
      folder = saveNewFolder.value.trim();
      if (!folder) { showToast('Enter a folder name'); return; }
    }
    if (!folder) { showToast('Pick a folder'); return; }
    getData((data) => {
      if (!data[folder]) data[folder] = [];
      data[folder].push({ label, url: currentTabInfo.url });
      setData(data, () => {
        showToast('Saved to "' + folder + '"');
        closeSaveForm();
        render();
      });
    });
  };

  saveCurrentBtn.addEventListener('click', openSaveForm);
  saveCancelBtn.addEventListener('click', closeSaveForm);
  saveConfirmBtn.addEventListener('click', doSaveCurrent);
  saveFolderSelect.addEventListener('change', () => {
    if (saveFolderSelect.value === '__new__') {
      saveNewFolder.classList.remove('hidden');
      saveNewFolder.focus();
    } else {
      saveNewFolder.classList.add('hidden');
    }
  });
  saveLabel.addEventListener('keydown', (e) => { if (e.key === 'Enter') doSaveCurrent(); });
  saveNewFolder.addEventListener('keydown', (e) => { if (e.key === 'Enter') doSaveCurrent(); });

  const buildLinkRow = (folderName, link, realIndex, links, q) => {
    const linkRow = document.createElement('div');
    linkRow.className = 'link';

    const fav = document.createElement('img');
    fav.className = 'favicon';
    fav.src = faviconUrl(link.url);
    fav.alt = '';
    fav.addEventListener('error', () => { fav.src = 'icons/www.png'; });

    const meta = document.createElement('div');
    meta.className = 'link-meta';
    const labelEl = document.createElement('div');
    labelEl.className = 'link-label';
    labelEl.innerHTML = highlight(link.label, q);
    const urlEl = document.createElement('div');
    urlEl.className = 'link-url';
    urlEl.innerHTML = highlight(shortUrl(link.url), q);
    urlEl.title = link.url;
    meta.appendChild(labelEl);
    meta.appendChild(urlEl);

    linkRow.addEventListener('click', () => chrome.tabs.create({ url: link.url }));

    const actions = document.createElement('div');
    actions.className = 'link-actions';

    const openIcon = createIcon('icons/www.png', 'Open link', () => {
      chrome.tabs.create({ url: link.url });
    });
    const incogIcon = createIcon('icons/incognito.png', 'Open in Incognito', () => {
      chrome.windows.create({ url: link.url, incognito: true });
    });
    const copyBtn = createTextIcon('⧉', 'Copy URL', 'copy-btn', async () => {
      try {
        await navigator.clipboard.writeText(link.url);
        showToast('URL copied');
      } catch { showToast('Copy failed'); }
    });
    const delIcon = createIcon('icons/delete.png', 'Delete link', async () => {
      const ok = await showConfirm('Delete link "' + link.label + '"?');
      if (!ok) return;
      getData((d) => {
        if (!d[folderName]) return;
        d[folderName].splice(realIndex, 1);
        setData(d, () => { showToast('Link deleted'); render(); });
      });
    });

    actions.appendChild(openIcon);
    actions.appendChild(incogIcon);
    actions.appendChild(copyBtn);
    actions.appendChild(delIcon);

    linkRow.appendChild(fav);
    linkRow.appendChild(meta);
    linkRow.appendChild(actions);
    return linkRow;
  };

const render = () => {
    getData((data) => {
      foldersDiv.innerHTML = '';
      const folderNames = Object.keys(data);
      if (folderNames.length === 0) {
        emptyState.classList.remove('hidden');
        return;
      }
      emptyState.classList.add('hidden');

      const q = searchQuery.trim().toLowerCase();
      let anyVisible = false;

      folderNames.forEach((folderName) => {
        const links = data[folderName] || [];
        let visibleLinks = links;
        let folderMatches = false;

        if (q) {
          folderMatches = folderName.toLowerCase().includes(q);
          const matched = links.filter(
            (l) => (l.label || '').toLowerCase().includes(q) ||
                   (l.url || '').toLowerCase().includes(q)
          );
          if (!folderMatches && matched.length === 0) return;
          visibleLinks = folderMatches ? links : matched;
        }
        anyVisible = true;

        const folderCard = document.createElement('div');
        folderCard.className = 'folder card';

        const isCollapsed = !!collapsedFolders[folderName] && !q;

        const header = document.createElement('div');
        header.className = 'folder-header';

        const headerLeft = document.createElement('div');
        headerLeft.className = 'folder-header-left';

        const chev = document.createElement('span');
        chev.className = 'chevron';
        chev.textContent = isCollapsed ? '\u25B8' : '\u25BE';
        headerLeft.appendChild(chev);

        const title = document.createElement('h3');
        title.className = 'folder-title';
        title.innerHTML = '\uD83D\uDCC1 ' + highlight(folderName, q);
        headerLeft.appendChild(title);

        const badge = document.createElement('span');
        badge.className = 'badge';
        badge.textContent = links.length;
        headerLeft.appendChild(badge);

        header.appendChild(headerLeft);

        const headerRight = document.createElement('div');
        headerRight.className = 'folder-actions';

        const body = document.createElement('div');
        body.className = 'folder-body' + (isCollapsed ? ' hidden' : '');

        const manual = document.createElement('div');
        manual.className = 'manual-add hidden';

        const manualLabel = document.createElement('input');
        manualLabel.className = 'input manual-label';
        manualLabel.placeholder = 'Label';

        const manualUrl = document.createElement('input');
        manualUrl.className = 'input manual-url';
        manualUrl.placeholder = 'https://...';

        const addManualBtn = createTextIcon('+', 'Add link manually', 'add-manual', () => {
          collapsedFolders[folderName] = false;
          body.classList.remove('hidden');
          chev.textContent = '\u25BE';
          manual.classList.toggle('hidden');
          if (!manual.classList.contains('hidden')) manualLabel.focus();
        });
        headerRight.appendChild(addManualBtn);

        const delFolderBtn = createIcon('icons/delete.png', 'Delete folder', async () => {
          const ok = await showConfirm(
            'Delete folder "' + folderName + '" and all its ' + links.length + ' link' + (links.length === 1 ? '' : 's') + '?'
          );
          if (!ok) return;
          getData((d) => {
            delete d[folderName];
            setData(d, () => { showToast('Folder deleted'); render(); });
          });
        });
        headerRight.appendChild(delFolderBtn);

        header.appendChild(headerRight);

        header.addEventListener('click', () => {
          if (q) return;
          collapsedFolders[folderName] = !collapsedFolders[folderName];
          render();
        });

        folderCard.appendChild(header);

        const manualBtnRow = document.createElement('div');
        manualBtnRow.className = 'button-group';

        const manualAddBtn = document.createElement('button');
        manualAddBtn.className = 'btn btn-primary';
        manualAddBtn.textContent = 'Add Link';
        manualAddBtn.addEventListener('click', () => {
          const label = manualLabel.value.trim();
          let url = manualUrl.value.trim();
          if (!label || !url) { showToast('Label and URL required'); return; }
          if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
          getData((d) => {
            if (!d[folderName]) d[folderName] = [];
            d[folderName].push({ label, url });
            setData(d, () => {
              manualLabel.value = '';
              manualUrl.value = '';
              manual.classList.add('hidden');
              showToast('Link added');
              render();
            });
          });
        });

        const manualCancelBtn = document.createElement('button');
        manualCancelBtn.className = 'btn btn-secondary';
        manualCancelBtn.textContent = 'Cancel';
        manualCancelBtn.addEventListener('click', () => {
          manual.classList.add('hidden');
          manualLabel.value = '';
          manualUrl.value = '';
        });

        manualBtnRow.appendChild(manualAddBtn);
        manualBtnRow.appendChild(manualCancelBtn);
        manual.appendChild(manualLabel);
        manual.appendChild(manualUrl);
        manual.appendChild(manualBtnRow);
        body.appendChild(manual);

        const linksList = document.createElement('div');
        linksList.className = 'link-list';

        if (visibleLinks.length === 0) {
          const empty = document.createElement('div');
          empty.className = 'link-empty';
          empty.textContent = q ? 'No matching links' : 'No links yet \u2014 click + to add one';
          linksList.appendChild(empty);
        } else {
          visibleLinks.forEach((link) => {
            const realIndex = links.indexOf(link);
            linksList.appendChild(buildLinkRow(folderName, link, realIndex, links, q));
          });
        }

        body.appendChild(linksList);
        folderCard.appendChild(body);
        foldersDiv.appendChild(folderCard);
      });

      if (q && !anyVisible) {
        const noRes = document.createElement('div');
        noRes.className = 'empty-state';
        noRes.innerHTML = '<div class="empty-icon">\uD83D\uDD0D</div><p>No results</p><span>Try a different search term</span>';
        foldersDiv.appendChild(noRes);
      }
    });
  };

  const addFolder = () => {
    const name = folderNameInput.value.trim();
    if (!name) return;
    getData((data) => {
      if (data[name]) { showToast('Folder already exists'); return; }
      data[name] = [];
      setData(data, () => {
        folderNameInput.value = '';
        showToast('Folder created');
        render();
      });
    });
  };

  addFolderBtn.addEventListener('click', addFolder);
  folderNameInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') addFolder(); });

  searchInput.addEventListener('input', () => {
    searchQuery = searchInput.value;
    clearSearchBtn.classList.toggle('hidden', !searchQuery);
    render();
  });
  clearSearchBtn.addEventListener('click', () => {
    searchInput.value = '';
    searchQuery = '';
    clearSearchBtn.classList.add('hidden');
    searchInput.focus();
    render();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!confirmOverlay.classList.contains('hidden')) { confirmNo.click(); return; }
      if (!saveForm.classList.contains('hidden')) { closeSaveForm(); return; }
      if (searchInput.value) { clearSearchBtn.click(); }
    }
  });

  render();
});