// popup.js — URL Saver + JSON Viewer
document.addEventListener('DOMContentLoaded', () => {
  const $ = (id) => document.getElementById(id);

  const foldersDiv = $('folders');
  const emptyState = $('emptyState');
  const folderNameInput = $('folderName');
  const addFolderBtn = $('addFolderBtn');
  const searchInput = $('searchInput');
  const clearSearchBtn = $('clearSearchBtn');
  const saveCurrentBtn = $('saveCurrentBtn');
  const saveForm = $('saveForm');
  const saveLabel = $('saveLabel');
  const saveUrlEl = $('saveUrl');
  const savePreviewFavicon = $('savePreviewFavicon');
  const saveFolderSelect = $('saveFolderSelect');
  const saveNewFolder = $('saveNewFolder');
  const saveConfirmBtn = $('saveConfirmBtn');
  const saveCancelBtn = $('saveCancelBtn');
  const toast = $('toast');
  const confirmOverlay = $('confirmOverlay');
  const confirmMessage = $('confirmMessage');
  const confirmYes = $('confirmYes');
  const confirmNo = $('confirmNo');

  let currentTabInfo = null;
  const collapsedFolders = {};
  let searchQuery = '';

  const getData = (cb) => chrome.storage.local.get(['urlData'], (r) => cb(r.urlData || {}));
  const setData = (data, cb) => chrome.storage.local.set({ urlData: data }, cb || (() => {}));

  const faviconUrl = (url) => {
    try { const u = new URL(url); return 'https://www.google.com/s2/favicons?domain=' + u.hostname + '&sz=32'; }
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
    const openIcon = createIcon('icons/www.png', 'Open link', () => chrome.tabs.create({ url: link.url }));
    const incogIcon = createIcon('icons/incognito.png', 'Open in Incognito', () => chrome.windows.create({ url: link.url, incognito: true }));
    const copyBtn = createTextIcon('⧉', 'Copy URL', 'copy-btn', async () => {
      try { await navigator.clipboard.writeText(link.url); showToast('URL copied'); }
      catch { showToast('Copy failed'); }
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
      if (folderNames.length === 0) { emptyState.classList.remove('hidden'); return; }
      emptyState.classList.add('hidden');
      const q = searchQuery.trim().toLowerCase();
      let anyVisible = false;

      folderNames.forEach((folderName) => {
        const links = data[folderName] || [];
        let visibleLinks = links;
        let folderMatches = false;
        if (q) {
          folderMatches = folderName.toLowerCase().includes(q);
          const matched = links.filter((l) =>
            (l.label || '').toLowerCase().includes(q) ||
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

  /* ============ TABS ============ */
  const tabUrlsBtn = $('tabUrlsBtn');
  const tabJsonBtn = $('tabJsonBtn');
  const tabUrls = $('tab-urls');
  const tabJson = $('tab-json');
  const appTitle = $('appTitle');

  const setActiveTab = (name, persist) => {
    const isJson = name === 'json';
    tabUrls.classList.toggle('hidden', isJson);
    tabJson.classList.toggle('hidden', !isJson);
    tabUrlsBtn.classList.toggle('active', !isJson);
    tabJsonBtn.classList.toggle('active', isJson);
    appTitle.textContent = isJson ? '{ } JSON Viewer' : '📁 URL Saver';
    if (persist !== false) chrome.storage.local.set({ activeTab: name });
    if (isJson) setTimeout(() => jsonInput.focus(), 50);
  };
  tabUrlsBtn.addEventListener('click', () => setActiveTab('urls'));
  tabJsonBtn.addEventListener('click', () => setActiveTab('json'));

  /* ============ JSON VIEWER ============ */
  const jsonInput       = $('jsonInput');
  const jsonFormatBtn   = $('jsonFormatBtn');
  const jsonMinifyBtn   = $('jsonMinifyBtn');
  const jsonCopyBtn     = $('jsonCopyBtn');
  const jsonClearBtn    = $('jsonClearBtn');
  const jsonStatus      = $('jsonStatus');
  const jsonTree        = $('jsonTree');
  const jsonTreeCard    = $('jsonTreeCard');
  const jsonEmptyState  = $('jsonEmptyState');
  const jsonSearchSec   = $('jsonSearchSection');
  const jsonSearchInput = $('jsonSearchInput');
  const jsonSearchCount = $('jsonSearchCount');
  const jsonSearchPrev  = $('jsonSearchPrev');
  const jsonSearchNext  = $('jsonSearchNext');
  const jsonSearchClear = $('jsonSearchClear');
  const jsonExpandAll   = $('jsonExpandAllBtn');
  const jsonCollapseAll = $('jsonCollapseAllBtn');

  let parsedJson = undefined;
  let jsonMatches = [];
  let jsonMatchIdx = -1;

  const smartParseJSON = (raw) => {
    const text = raw.trim();
    if (!text) return { ok: false, empty: true };
    let value;
    try { value = JSON.parse(text); }
    catch (e) { return { ok: false, error: e.message }; }
    let depth = 0;
    while (typeof value === 'string' && depth < 3) {
      const trimmed = value.trim();
      if (!(trimmed.startsWith('{') || trimmed.startsWith('['))) break;
      try { value = JSON.parse(trimmed); depth++; } catch { break; }
    }
    return { ok: true, value, unwrapped: depth };
  };

  const countKeys = (v) => {
    if (Array.isArray(v)) return v.reduce((s, x) => s + countKeys(x), 0);
    if (v && typeof v === 'object') {
      return Object.keys(v).length + Object.values(v).reduce((s, x) => s + countKeys(x), 0);
    }
    return 0;
  };

  const describe = (v, unwrapped) => {
    const t = Array.isArray(v) ? 'array' : v === null ? 'null' : typeof v;
    let msg = '';
    if (t === 'array') msg = 'Valid JSON • array of ' + v.length + ' item' + (v.length === 1 ? '' : 's');
    else if (t === 'object') {
      const k = Object.keys(v).length;
      msg = 'Valid JSON • object with ' + k + ' key' + (k === 1 ? '' : 's') + ' • ' + countKeys(v) + ' total';
    } else msg = 'Valid JSON • ' + t;
    if (unwrapped > 0) msg += ' • un-escaped ' + unwrapped + '×';
    return msg;
  };

  const setJsonStatus = (msg, kind) => {
    jsonStatus.textContent = msg;
    jsonStatus.classList.remove('ok', 'err');
    if (kind) jsonStatus.classList.add(kind);
  };

  const esc = escapeHtml;

  const hlText = (text, q) => {
    if (!q) return esc(text);
    const src = String(text);
    const lower = src.toLowerCase();
    const ql = q.toLowerCase();
    let out = '', i = 0;
    while (i < src.length) {
      const idx = lower.indexOf(ql, i);
      if (idx === -1) { out += esc(src.slice(i)); break; }
      out += esc(src.slice(i, idx));
      out += '<mark>' + esc(src.slice(idx, idx + ql.length)) + '</mark>';
      i = idx + ql.length;
    }
    return out;
  };

  // Recursive tree renderer. Returns a node element.
  const renderNode = (key, value, isLast, query) => {
    const node = document.createElement('div');
    node.className = 'jt-node';

    const row = document.createElement('div');
    row.className = 'jt-row';

    const toggle = document.createElement('span');
    toggle.className = 'jt-toggle';
    row.appendChild(toggle);

    const isArr = Array.isArray(value);
    const isObj = value && typeof value === 'object';

    if (key !== null) {
      const kSpan = document.createElement('span');
      if (typeof key === 'number') {
        kSpan.innerHTML = '<span class="jt-key">' + hlText(String(key), query) + '</span><span class="jt-colon">:</span>';
      } else {
        kSpan.innerHTML = '<span class="jt-key-quote">"</span><span class="jt-key">' + hlText(String(key), query) + '</span><span class="jt-key-quote">"</span><span class="jt-colon">:</span>';
      }
      row.appendChild(kSpan);
    }

    if (isObj) {
      const entries = isArr ? value.map((v, i) => [i, v]) : Object.keys(value).map((k) => [k, value[k]]);
      const openCh = isArr ? '[' : '{';
      const closeCh = isArr ? ']' : '}';

      row.classList.add('collapsible');
      toggle.textContent = '▾';

      const bracketOpen = document.createElement('span');
      bracketOpen.className = 'jt-bracket';
      bracketOpen.textContent = openCh;
      row.appendChild(bracketOpen);

      const preview = document.createElement('span');
      preview.className = 'jt-preview';
      preview.textContent = entries.length === 0
        ? closeCh + (isLast ? '' : ',')
        : ' ' + entries.length + ' ' + (isArr ? 'item' : 'key') + (entries.length === 1 ? '' : 's') + ' ' + closeCh + (isLast ? '' : ',');
      preview.style.display = 'none';
      row.appendChild(preview);

      node.appendChild(row);

      const childrenBox = document.createElement('div');
      childrenBox.className = 'jt-children';
      entries.forEach(([k, v], i) => {
        childrenBox.appendChild(renderNode(k, v, i === entries.length - 1, query));
      });
      node.appendChild(childrenBox);

      const closeRow = document.createElement('div');
      closeRow.className = 'jt-row';
      closeRow.innerHTML = '<span class="jt-toggle leaf"></span><span class="jt-bracket">' + closeCh + '</span>' + (isLast ? '' : '<span class="jt-colon">,</span>');
      node.appendChild(closeRow);

      const setCollapsed = (collapsed) => {
        childrenBox.classList.toggle('hidden', collapsed);
        closeRow.style.display = collapsed ? 'none' : '';
        preview.style.display = collapsed ? '' : 'none';
        toggle.textContent = collapsed ? '▸' : '▾';
        node.dataset.collapsed = collapsed ? '1' : '0';
      };
      node.__setCollapsed = setCollapsed;
      row.addEventListener('click', (e) => {
        e.stopPropagation();
        setCollapsed(node.dataset.collapsed !== '1');
      });
    } else {
      toggle.classList.add('leaf');
      const valSpan = document.createElement('span');
      const suffix = isLast ? '' : '<span class="jt-colon">,</span>';
      let cls, displayHtml, copyValue;
      if (typeof value === 'string') {
        cls = 'jt-string';
        displayHtml = '<span class="jt-str-quote">"</span><span class="' + cls + '">' + hlText(value, query) + '</span><span class="jt-str-quote">"</span>' + suffix;
        copyValue = value;
      } else if (typeof value === 'number') {
        displayHtml = '<span class="jt-number">' + hlText(String(value), query) + '</span>' + suffix;
        copyValue = String(value);
      } else if (typeof value === 'boolean') {
        displayHtml = '<span class="jt-bool">' + hlText(String(value), query) + '</span>' + suffix;
        copyValue = String(value);
      } else if (value === null) {
        displayHtml = '<span class="jt-null">null</span>' + suffix;
        copyValue = 'null';
      } else {
        displayHtml = '<span>' + esc(String(value)) + '</span>' + suffix;
        copyValue = String(value);
      }
      valSpan.innerHTML = displayHtml;
      row.appendChild(valSpan);

      const copyBtn = document.createElement('button');
      copyBtn.className = 'jt-copy';
      copyBtn.type = 'button';
      copyBtn.textContent = '⧉';
      copyBtn.title = 'Copy value';
      copyBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        try { await navigator.clipboard.writeText(copyValue); showToast('Value copied'); }
        catch { showToast('Copy failed'); }
      });
      row.appendChild(copyBtn);

      node.appendChild(row);
    }

    return node;
  };

  const renderJsonTree = (value, query) => {
    jsonTree.innerHTML = '';
    if (value === undefined) return;
    const rootNode = renderNode(null, value, true, query);
    jsonTree.appendChild(rootNode);
  };

  // Expand/collapse all
  const setAllCollapsed = (collapsed) => {
    jsonTree.querySelectorAll('.jt-node').forEach((n) => {
      if (n.__setCollapsed) n.__setCollapsed(collapsed);
    });
  };

  // ----- Search -----
  const clearJsonSearchState = () => {
    jsonMatches = [];
    jsonMatchIdx = -1;
    jsonSearchCount.textContent = '';
    jsonSearchPrev.disabled = true;
    jsonSearchNext.disabled = true;
  };

  const doJsonSearch = (query) => {
    // Re-render tree with highlights baked in
    if (parsedJson === undefined) return;
    renderJsonTree(parsedJson, query);
    clearJsonSearchState();
    if (!query) {
      jsonSearchClear.classList.add('hidden');
      return;
    }
    jsonSearchClear.classList.remove('hidden');

    // Collect matches
    const rows = jsonTree.querySelectorAll('.jt-row');
    rows.forEach((r) => {
      if (r.querySelector('mark')) jsonMatches.push(r);
    });

    if (jsonMatches.length === 0) {
      jsonSearchCount.textContent = '0/0';
      return;
    }

    // Ensure ancestors of every match are expanded
    jsonMatches.forEach((row) => {
      let el = row.parentElement;
      while (el && el !== jsonTree) {
        if (el.classList && el.classList.contains('jt-children')) {
          el.classList.remove('hidden');
          const parentNode = el.parentElement;
          if (parentNode && parentNode.__setCollapsed) parentNode.__setCollapsed(false);
        }
        el = el.parentElement;
      }
    });

    jsonSearchPrev.disabled = false;
    jsonSearchNext.disabled = false;
    focusMatch(0);
  };

  const focusMatch = (idx) => {
    if (jsonMatches.length === 0) return;
    if (idx < 0) idx = jsonMatches.length - 1;
    if (idx >= jsonMatches.length) idx = 0;
    if (jsonMatchIdx >= 0 && jsonMatches[jsonMatchIdx]) {
      jsonMatches[jsonMatchIdx].classList.remove('jt-current-match');
    }
    jsonMatchIdx = idx;
    const el = jsonMatches[idx];
    el.classList.add('jt-current-match');
    el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    jsonSearchCount.textContent = (idx + 1) + '/' + jsonMatches.length;
  };

  const processJsonInput = () => {
    const raw = jsonInput.value;
    const res = smartParseJSON(raw);
    if (res.empty) {
      parsedJson = undefined;
      jsonTree.innerHTML = '';
      jsonTreeCard.classList.add('hidden');
      jsonSearchSec.classList.add('hidden');
      jsonEmptyState.classList.remove('hidden');
      setJsonStatus('Waiting for input…');
      return;
    }
    if (!res.ok) {
      parsedJson = undefined;
      jsonTree.innerHTML = '';
      jsonTreeCard.classList.add('hidden');
      jsonSearchSec.classList.add('hidden');
      jsonEmptyState.classList.add('hidden');
      setJsonStatus('❌ Invalid JSON: ' + res.error, 'err');
      return;
    }
    parsedJson = res.value;
    jsonEmptyState.classList.add('hidden');
    jsonTreeCard.classList.remove('hidden');
    jsonSearchSec.classList.remove('hidden');
    setJsonStatus('✔ ' + describe(res.value, res.unwrapped), 'ok');
    // Re-render tree with current search (if any)
    doJsonSearch(jsonSearchInput.value);
    // Persist input
    chrome.storage.local.set({ jsonLastInput: raw });
  };

  // Debounced live parse
  let jsonParseTimer = null;
  jsonInput.addEventListener('input', () => {
    clearTimeout(jsonParseTimer);
    jsonParseTimer = setTimeout(processJsonInput, 250);
  });

  // Format button — pretty-print and re-parse
  jsonFormatBtn.addEventListener('click', () => {
    const res = smartParseJSON(jsonInput.value);
    if (!res.ok) {
      if (res.empty) showToast('Nothing to format');
      else showToast('Invalid JSON');
      processJsonInput();
      return;
    }
    jsonInput.value = JSON.stringify(res.value, null, 2);
    processJsonInput();
    showToast('Formatted');
  });

  jsonMinifyBtn.addEventListener('click', () => {
    const res = smartParseJSON(jsonInput.value);
    if (!res.ok) {
      if (res.empty) showToast('Nothing to minify');
      else showToast('Invalid JSON');
      return;
    }
    jsonInput.value = JSON.stringify(res.value);
    processJsonInput();
    showToast('Minified');
  });

  jsonCopyBtn.addEventListener('click', async () => {
    if (parsedJson === undefined) {
      if (!jsonInput.value.trim()) { showToast('Nothing to copy'); return; }
      try { await navigator.clipboard.writeText(jsonInput.value); showToast('Copied'); }
      catch { showToast('Copy failed'); }
      return;
    }
    try {
      await navigator.clipboard.writeText(JSON.stringify(parsedJson, null, 2));
      showToast('JSON copied');
    } catch { showToast('Copy failed'); }
  });

  jsonClearBtn.addEventListener('click', () => {
    jsonInput.value = '';
    parsedJson = undefined;
    jsonTree.innerHTML = '';
    jsonTreeCard.classList.add('hidden');
    jsonSearchSec.classList.add('hidden');
    jsonEmptyState.classList.remove('hidden');
    jsonSearchInput.value = '';
    clearJsonSearchState();
    jsonSearchClear.classList.add('hidden');
    setJsonStatus('Waiting for input…');
    chrome.storage.local.remove('jsonLastInput');
    jsonInput.focus();
  });

  jsonSearchInput.addEventListener('input', () => {
    clearTimeout(jsonSearchInput._t);
    jsonSearchInput._t = setTimeout(() => doJsonSearch(jsonSearchInput.value), 120);
  });
  jsonSearchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (jsonMatches.length === 0) return;
      focusMatch(jsonMatchIdx + (e.shiftKey ? -1 : 1));
    }
  });
  jsonSearchPrev.addEventListener('click', () => focusMatch(jsonMatchIdx - 1));
  jsonSearchNext.addEventListener('click', () => focusMatch(jsonMatchIdx + 1));
  jsonSearchClear.addEventListener('click', () => {
    jsonSearchInput.value = '';
    jsonSearchClear.classList.add('hidden');
    doJsonSearch('');
    jsonSearchInput.focus();
  });

  jsonExpandAll.addEventListener('click', () => setAllCollapsed(false));
  jsonCollapseAll.addEventListener('click', () => setAllCollapsed(true));

  // Restore last input + active tab
  chrome.storage.local.get(['activeTab', 'jsonLastInput'], (r) => {
    if (r.jsonLastInput) {
      jsonInput.value = r.jsonLastInput;
      processJsonInput();
    }
    if (r.activeTab === 'json') setActiveTab('json', false);
  });
});
