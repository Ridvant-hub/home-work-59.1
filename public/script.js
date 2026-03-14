(function () {
  'use strict';

  const API = '/api/files';

  const dom = {
    fileList: document.getElementById('fileList'),
    listStatus: document.getElementById('listStatus'),
    fileName: document.getElementById('fileName'),
    btnRead: document.getElementById('btnRead'),
    fileContent: document.getElementById('fileContent'),
    readStatus: document.getElementById('readStatus'),
    newFileName: document.getElementById('newFileName'),
    newFileContent: document.getElementById('newFileContent'),
    btnCreate: document.getElementById('btnCreate'),
    createStatus: document.getElementById('createStatus'),
    createForm: document.getElementById('createForm'),
    btnRefresh: document.getElementById('btnRefresh'),
    compressFileName: document.getElementById('compressFileName'),
    btnCompress: document.getElementById('btnCompress'),
    compressStatus: document.getElementById('compressStatus'),
    decompressFileName: document.getElementById('decompressFileName'),
    btnDecompress: document.getElementById('btnDecompress'),
    decompressStatus: document.getElementById('decompressStatus'),
  };

  function setStatus(element, text, isError = false) {
    if (!element) return;
    element.textContent = text;
    element.className = 'status' + (isError ? ' error' : ' success');
  }

  function setLoading(button, loading) {
    if (!button) return;
    button.disabled = loading;
    button.setAttribute('aria-busy', loading ? 'true' : 'false');
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  async function loadFileList() {
    dom.fileList.innerHTML = '';
    setStatus(dom.listStatus, 'Завантаження…');
    dom.listStatus.classList.remove('error', 'success');
    setLoading(dom.btnRefresh, true);

    try {
      const res = await fetch(API);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Помилка запиту');

      const files = data.files || [];
      if (files.length === 0) {
        dom.fileList.innerHTML = '<li class="empty">Немає файлів у папці data/</li>';
        setStatus(dom.listStatus, 'Список порожній.');
      } else {
        files.forEach(function (file) {
          const li = document.createElement('li');
          li.innerHTML = '<span>' + escapeHtml(file.name) + '</span><span class="size">' + file.size + ' байт</span>';
          li.addEventListener('click', function () {
            dom.fileName.value = file.name;
            readFile(file.name);
          });
          dom.fileList.appendChild(li);
        });
        setStatus(dom.listStatus, 'Файлів: ' + files.length);
      }
    } catch (err) {
      setStatus(dom.listStatus, err.message, true);
    } finally {
      setLoading(dom.btnRefresh, false);
    }
  }

  async function readFile(name) {
    dom.fileContent.textContent = '';
    setStatus(dom.readStatus, 'Читання…');
    dom.readStatus.classList.remove('error', 'success');
    setLoading(dom.btnRead, true);

    try {
      const res = await fetch(API + '/' + encodeURIComponent(name));
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Помилка читання');

      dom.fileContent.textContent = data.content !== undefined ? data.content : '(порожній файл)';
      setStatus(dom.readStatus, 'Файл: ' + data.name);
    } catch (err) {
      setStatus(dom.readStatus, err.message, true);
    } finally {
      setLoading(dom.btnRead, false);
    }
  }

  async function createFile() {
    const name = dom.newFileName.value.trim();
    const content = dom.newFileContent.value;

    if (!name) {
      setStatus(dom.createStatus, 'Введіть ім\'я файлу.', true);
      return;
    }

    setStatus(dom.createStatus, 'Збереження…');
    dom.createStatus.classList.remove('error', 'success');
    setLoading(dom.btnCreate, true);

    try {
      const res = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name, content: content }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Помилка запису');

      setStatus(dom.createStatus, 'Збережено: ' + data.name);
      dom.newFileName.value = '';
      dom.newFileContent.value = '';
      loadFileList();
    } catch (err) {
      setStatus(dom.createStatus, err.message, true);
    } finally {
      setLoading(dom.btnCreate, false);
    }
  }

  dom.btnRefresh.addEventListener('click', loadFileList);

  dom.btnRead.addEventListener('click', function () {
    const name = dom.fileName.value.trim();
    if (name) readFile(name);
    else setStatus(dom.readStatus, 'Введіть ім\'я файлу.', true);
  });

  dom.createForm.addEventListener('submit', function (e) {
    e.preventDefault();
    createFile();
  });

  async function compressFile() {
    const name = dom.compressFileName.value.trim();
    if (!name) {
      setStatus(dom.compressStatus, 'Введіть ім\'я файлу.', true);
      return;
    }
    setStatus(dom.compressStatus, 'Стиснення…');
    dom.compressStatus.classList.remove('error', 'success');
    setLoading(dom.btnCompress, true);
    try {
      const res = await fetch(API + '/compress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Помилка стиснення');
      setStatus(dom.compressStatus, 'Створено: ' + data.name);
      loadFileList();
    } catch (err) {
      setStatus(dom.compressStatus, err.message, true);
    } finally {
      setLoading(dom.btnCompress, false);
    }
  }

  async function decompressFile() {
    const name = dom.decompressFileName.value.trim();
    if (!name) {
      setStatus(dom.decompressStatus, 'Введіть ім\'я .gz файлу.', true);
      return;
    }
    if (!name.endsWith('.gz')) {
      setStatus(dom.decompressStatus, 'Файл повинен мати розширення .gz', true);
      return;
    }
    setStatus(dom.decompressStatus, 'Розпакування…');
    dom.decompressStatus.classList.remove('error', 'success');
    setLoading(dom.btnDecompress, true);
    try {
      const res = await fetch(API + '/decompress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Помилка розпакування');
      setStatus(dom.decompressStatus, 'Створено: ' + data.name);
      loadFileList();
    } catch (err) {
      setStatus(dom.decompressStatus, err.message, true);
    } finally {
      setLoading(dom.btnDecompress, false);
    }
  }

  dom.btnCompress.addEventListener('click', compressFile);
  dom.btnDecompress.addEventListener('click', decompressFile);

  loadFileList();
})();
