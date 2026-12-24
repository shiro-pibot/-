(() => {
  'use strict';
  const chunks = [
    './Services_Bookshelf_00_config.js',
    './Services_Bookshelf_04_chunk_1.js',
    './Services_Bookshelf_05_chunk_2.js',
    './Services_Bookshelf_06_chunk_3.js',
    './Services_Bookshelf_07_chunk_4.js',
    './Services_Bookshelf_08_chunk_5.js'
  ];
  const state = window.__SERVICES_BOOKSHELF_STATUS__ = {};

  function status(part, value) {
    state[part] = value;
    console.log('[Services Bookshelf ' + part + '] ' + value);
    window.dispatchEvent(new CustomEvent('services-bookshelf-status', {
      detail: { part, status: value }
    }));
  }

  async function load() {
    const parts = [];
    for (let i = 0; i < chunks.length; i++) {
      const part = i === 0 ? 'CONFIG' : String(i).padStart(2, '0');
      status(part, 'loading');
      try {
        const response = await fetch(chunks[i], { cache: 'no-cache' });
        if (!response.ok) throw new Error('HTTP ' + response.status);
        parts.push(await response.text());
        status(part, 'loaded');
      } catch (error) {
        status(part, 'error: ' + error.message);
        console.error('[Services Bookshelf ' + part + '] fetch failed', error);
        return;
      }
    }

    try {
      status('ALL', 'executing');
      (0, eval)(parts.join('\n'));
      status('ALL', 'ready');
    } catch (error) {
      status('ALL', 'error: ' + error.message);
      console.error('[Services Bookshelf ALL] execution failed', error);
    }
  }

  load();
})();