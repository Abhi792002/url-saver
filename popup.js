document.addEventListener('DOMContentLoaded', function () {
    const folderInput = document.getElementById('folderName');
    const addFolderBtn = document.getElementById('addFolderBtn');
    const foldersDiv = document.getElementById('folders');
  
    function render() {
      chrome.storage.local.get(['urlData'], function (result) {
        foldersDiv.innerHTML = '';
        const data = result.urlData || {};
  
        Object.keys(data).forEach(folderName => {
          const folderCard = document.createElement('div');
          folderCard.className = 'folder';
  
          const title = document.createElement('h3');
          title.textContent = folderName;
  
          const labelInput = document.createElement('input');
          labelInput.placeholder = 'Label';
          labelInput.className = 'link-input';
  
          const urlInput = document.createElement('input');
          urlInput.placeholder = 'URL';
          urlInput.className = 'link-input';
  
          const addLinkBtn = document.createElement('button');
        addLinkBtn.textContent = 'Add Link';
        addLinkBtn.className = 'link-add-btn';

        const deleteFolderBtn = document.createElement('button'); // ✅ fixed
        deleteFolderBtn.textContent = 'Delete Folder';            // ✅ fixed
        deleteFolderBtn.className = 'link-delete-btn';            // ✅ fixed

        addLinkBtn.onclick = () => {
        const label = labelInput.value.trim();
        const url = urlInput.value.trim();
        if (!label || !url) return;

        data[folderName].push({ label, url });
        chrome.storage.local.set({ urlData: data }, render);
        };

        deleteFolderBtn.onclick = () => {                         // ✅ fixed
        const confirmDelete = confirm(`Are you sure you want to delete the folder "${folderName}" and all its links?`);
        if (!confirmDelete) return;

        delete data[folderName];
        chrome.storage.local.set({ urlData: data }, render);
        };

        const buttonGroup = document.createElement('div');
        buttonGroup.className = 'button-group';

        buttonGroup.appendChild(addLinkBtn);
        buttonGroup.appendChild(deleteFolderBtn);

        folderCard.appendChild(title);
        folderCard.appendChild(labelInput);
        folderCard.appendChild(urlInput);
        folderCard.appendChild(buttonGroup);
  
          const linksList = document.createElement('div');
          linksList.className = 'link-list';
  
          data[folderName].forEach((link, index) => {
            const linkRow = document.createElement('div');
            linkRow.className = 'link';
  
            const label = document.createElement('span');
            label.textContent = link.label;
            label.className = 'link-label';
  
            const actions = document.createElement('div');
            actions.className = 'link-actions';
  
            const openIcon = createIcon('icons/www.png', 'Open link', () => {
              chrome.tabs.create({ url: link.url });
            });
  
            const incogIcon = createIcon('icons/incognito.png', 'Open in Incognito', () => {
              chrome.windows.create({ url: link.url, incognito: true });
            });
  
            const delIcon = createIcon('icons/delete.png', 'Delete', () => {
              data[folderName].splice(index, 1);
              chrome.storage.local.set({ urlData: data }, render);
            });
  
            actions.appendChild(openIcon);
            actions.appendChild(incogIcon);
            actions.appendChild(delIcon);
  
            linkRow.appendChild(label);
            linkRow.appendChild(actions);
  
            linksList.appendChild(linkRow);
          });
  
          folderCard.appendChild(linksList);
          foldersDiv.appendChild(folderCard);
        });
      });
    }
  
    function createIcon(src, alt, onClick) {
      const img = document.createElement('img');
      img.src = src;
      img.alt = alt;
      img.title = alt;
      img.className = 'icon-btn';
      img.onclick = onClick;
      return img;
    }
  
    addFolderBtn.addEventListener('click', () => {
      const folderName = folderInput.value.trim();
      if (!folderName) return;
  
      chrome.storage.local.get(['urlData'], function (result) {
        const data = result.urlData || {};
        if (!data[folderName]) {
          data[folderName] = [];
          chrome.storage.local.set({ urlData: data }, render);
        }
      });
  
      folderInput.value = '';
    });
  
    render();
  });
  