// ============================================================
// AudioConvert Pro — app.js
// FFmpeg.wasm 0.12.10, local core files, no CORS
// ============================================================

// ---- Constants ----
const AUDIO_EXTENSIONS = ['mp3', 'wav', 'flac', 'aac', 'ogg', 'm4a', 'wma', 'aiff'];
const VIDEO_EXTENSIONS = ['mp4', 'mkv', 'avi', 'mov', 'webm'];
const ALL_EXTENSIONS = [...AUDIO_EXTENSIONS, ...VIDEO_EXTENSIONS];

const MIME_MAP = {
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
  flac: 'audio/flac',
  aac: 'audio/aac',
  ogg: 'audio/ogg',
  m4a: 'audio/mp4',
  wma: 'audio/x-ms-wma',
  aiff: 'audio/aiff',
};

const OUTPUT_FORMATS = AUDIO_EXTENSIONS;
const FORMAT_LABELS = {
  mp3: 'MP3', wav: 'WAV', flac: 'FLAC', aac: 'AAC',
  ogg: 'OGG', m4a: 'M4A', wma: 'WMA', aiff: 'AIFF',
};

const DISPLAY_FORMATS = [
  'MP3', 'WAV', 'FLAC', 'AAC', 'OGG', 'M4A', 'WMA', 'AIFF',
  '🎬 MP4→MP3', '🎬 MKV→MP3',
];

function getQualityArgs(format, quality) {
  const bitrate = { high: '320k', medium: '192k', low: '128k' }[quality] || '192k';
  const args = {
    mp3:  ['-c:a', 'libmp3lame', '-b:a', bitrate],
    wav:  ['-c:a', 'pcm_s16le'],
    flac: ['-c:a', 'flac'],
    aac:  ['-c:a', 'aac', '-b:a', bitrate],
    ogg:  ['-c:a', 'libvorbis', '-q:a', quality === 'high' ? '6' : '3'],
    m4a:  ['-c:a', 'aac', '-b:a', bitrate],
    wma:  ['-c:a', 'wmav2', '-b:a', bitrate],
    aiff: ['-c:a', 'pcm_s16be'],
  };
  return args[format] || args.mp3;
}

// ---- Config ----
const CONFIG = {
  FFMPEG_CDN: 'https://cdn.jsdelivr.net/npm/@ffmpeg/ffmpeg@0.12.10/dist/esm/index.js',
  CORE_JS: 'ffmpeg-core.js',
  MAX_RETRIES: 3,
  RETRY_DELAYS: [2000, 4000, 8000],
  MAX_LOG_ENTRIES: 50,
  TOAST_DURATION: 3500,
  LARGE_FILE_THRESHOLD: 50 * 1024 * 1024,
};

// ---- AppState ----
class AppState {
  constructor() {
    this._initial();
  }

  _initial() {
    this._state = {
      engine: {
        status: 'idle',
        retryCount: 0,
        error: null,
        logs: [],
      },
      files: [],
      ui: {
        globalFormat: 'mp3',
        globalQuality: 'medium',
        toast: null,
        expandedFaqIndex: -1,
        converting: false,
        showLogPanel: false,
      },
      limits: {
        maxFiles: 1,
        maxFileSize: 100 * 1024 * 1024,
      },
    };
  }

  get state() {
    return this._state;
  }

  update(partial) {
    this._merge(this._state, partial);
    render();
  }

  _merge(target, source) {
    for (const key of Object.keys(source)) {
      if (
        source[key] !== null &&
        typeof source[key] === 'object' &&
        !Array.isArray(source[key]) &&
        typeof target[key] === 'object' &&
        !Array.isArray(target[key])
      ) {
        this._merge(target[key], source[key]);
      } else {
        target[key] = source[key];
      }
    }
  }
}

const app = new AppState();

// ---- EngineManager ----
let ffmpeg = null;
let ffmpegLoading = false;

const EngineManager = {
  get ffmpeg() {
    return ffmpeg;
  },

  get isLoaded() {
    return app.state.engine.status === 'ready';
  },

  _log(level, message) {
    const logs = app.state.engine.logs;
    logs.push({
      time: new Date().toLocaleTimeString(),
      level,
      message: String(message),
    });
    if (logs.length > CONFIG.MAX_LOG_ENTRIES) {
      logs.splice(0, logs.length - CONFIG.MAX_LOG_ENTRIES);
    }
    app.update({ engine: { logs } });
  },

  async load() {
    if (app.state.engine.status === 'ready' || ffmpegLoading) return;
    ffmpegLoading = true;

    try {
      app.update({ engine: { status: 'loading', retryCount: 0, error: null } });

      const mod = await import(CONFIG.FFMPEG_CDN);
      ffmpeg = new mod.FFmpeg();

      ffmpeg.on('log', ({ message }) => {
        const level = message.toLowerCase().includes('error')
          ? 'error'
          : message.toLowerCase().includes('warn')
            ? 'warn'
            : 'info';
        this._log(level, `[ffmpeg] ${message}`);

        if (
          message.toLowerCase().includes('out of memory') ||
          message.toLowerCase().includes('oom')
        ) {
          app.update({
            ui: {
              toast: {
                type: 'error',
                message: '⚠️ 内存不足，请关闭其他标签页后重试',
              },
            },
          });
        }
      });

      await ffmpeg.load({ classWorkerURL: CONFIG.CORE_JS });

      ffmpegLoading = false;
      app.update({
        engine: { status: 'ready', retryCount: 0, error: null },
      });

      setTimeout(() => {
        if (app.state.engine.status === 'ready') {
          const el = document.getElementById('engineIndicator');
          if (el) el.classList.remove('is-visible');
        }
      }, 3000);
    } catch (err) {
      ffmpegLoading = false;
      const retryCount = app.state.engine.retryCount + 1;
      this._log(
        'error',
        `Engine load failed (attempt ${retryCount}/${CONFIG.MAX_RETRIES}): ${err.message}`
      );

      if (retryCount <= CONFIG.MAX_RETRIES) {
        app.update({
          engine: { status: 'retrying', retryCount },
        });
        const delay = CONFIG.RETRY_DELAYS[retryCount - 1] || 8000;
        setTimeout(() => this.load(), delay);
      } else {
        app.update({
          engine: { status: 'error', error: err.message },
        });
      }
    }
  },
};

// ---- FileValidator ----
const FileValidator = {
  validate(file) {
    const ext = getExtension(file.name);

    if (!ALL_EXTENSIONS.includes(ext)) {
      return {
        valid: false,
        error: { code: 'unsupported_format', message: `不支持 .${ext} 格式` },
      };
    }

    if (file.size > app.state.limits.maxFileSize) {
      return {
        valid: false,
        error: {
          code: 'file_too_large',
          message: `文件超过 ${formatSize(app.state.limits.maxFileSize)} 限制`,
        },
      };
    }

    if (file.size === 0) {
      return {
        valid: false,
        error: { code: 'empty_file', message: '文件为空' },
      };
    }

    return { valid: true };
  },
};

// ---- Converter ----
const Converter = {
  async convert(fileObj) {
    const startedAt = Date.now();

    try {
      fileObj.status = 'converting';
      fileObj.progress = 0;
      fileObj.error = null;
      render();

      const quality = app.state.ui.globalQuality;
      const inputExt = getExtension(fileObj.file.name);
      const outExt = fileObj.outputFormat;
      const inName = `in_${fileObj.id}.${inputExt}`;
      const outName = `out_${fileObj.id}.${outExt}`;

      // Stage 1: Write file to WASM
      fileObj.progress = 5;
      render();
      const data = new Uint8Array(await fileObj.file.arrayBuffer());
      await ffmpeg.writeFile(inName, data);
      fileObj.progress = 15;
      render();

      // Stage 2: Build args & execute
      const args = ['-i', inName, '-y'];
      if (VIDEO_EXTENSIONS.includes(inputExt)) {
        args.push('-vn');
      }
      args.push(...getQualityArgs(outExt, quality), outName);
      fileObj.progress = 20;
      render();

      await ffmpeg.exec(args);
      fileObj.progress = 70;
      render();

      // Stage 3: Read output
      const outData = await ffmpeg.readFile(outName);
      fileObj.progress = 90;
      render();

      // Stage 4: Create blob
      const mime = MIME_MAP[outExt] || 'audio/mpeg';
      fileObj.outputBlob = new Blob([outData.buffer], { type: mime });
      fileObj.outputName =
        fileObj.file.name.replace(/\.[^.]+$/, '') + '.' + outExt;
      fileObj.status = 'done';
      fileObj.progress = 100;
      fileObj.duration = Date.now() - startedAt;

      // Cleanup
      try { await ffmpeg.deleteFile(inName); } catch (_) {}
      try { await ffmpeg.deleteFile(outName); } catch (_) {}

      // Auto-download single file
      if (app.state.files.filter(f => f.status === 'done').length === 1) {
        downloadBlob(fileObj);
      }

      render();
    } catch (err) {
      try {
        const inputExt = getExtension(fileObj.file.name);
        await ffmpeg.deleteFile(`in_${fileObj.id}.${inputExt}`);
      } catch (_) {}

      fileObj.status = 'error';
      fileObj.progress = 0;
      fileObj.error = {
        code: 'conversion_failed',
        message: err.message || '转换失败',
      };

      EngineManager._log(
        'error',
        `Conversion failed for ${fileObj.file.name}: ${err.message}`
      );
      render();
    }
  },
};

// ---- Helpers ----
function getExtension(filename) {
  return filename.split('.').pop().toLowerCase();
}

function formatSize(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / 1048576).toFixed(1) + ' MB';
}

function generateId() {
  return crypto.randomUUID();
}

function downloadBlob(fileObj) {
  if (!fileObj.outputBlob) return;
  const url = URL.createObjectURL(fileObj.outputBlob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileObj.outputName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ---- HTML escape helpers ----
function escapeHTML(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function escapeAttr(str) {
  return str.replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

// ---- UIRenderer ----
function render() {
  const s = app.state;

  renderEngineIndicator(s.engine);
  renderToast(s.ui.toast);
  renderFileList(s.files, s.ui.converting);
  renderLogPanel(s.ui.showLogPanel, s.engine.logs);
  updateButtons(s);
}

function renderEngineIndicator(eng) {
  const el = document.getElementById('engineIndicator');
  const dot = document.getElementById('engineDot');
  const text = document.getElementById('engineText');
  if (!el || !dot || !text) return;

  el.classList.add('is-visible');
  el.classList.remove('is-ready', 'is-retrying', 'is-error');
  dot.className = 'engine-indicator__dot';

  const msgs = {
    idle: '引擎等待中...',
    loading: '引擎准备中...',
    retrying: `引擎加载中，重试 ${eng.retryCount}/${CONFIG.MAX_RETRIES}...`,
    ready: '引擎就绪 ✅',
    error: '引擎加载失败 ⚠️',
  };

  text.textContent = msgs[eng.status] || eng.status;

  switch (eng.status) {
    case 'loading':
      dot.classList.add('engine-indicator__dot--loading');
      break;
    case 'ready':
      el.classList.add('is-ready');
      dot.classList.add('engine-indicator__dot--ready');
      break;
    case 'retrying':
      el.classList.add('is-retrying');
      dot.classList.add('engine-indicator__dot--retrying');
      break;
    case 'error':
      el.classList.add('is-error');
      dot.classList.add('engine-indicator__dot--error');
      break;
  }
}

function renderToast(toast) {
  const el = document.getElementById('toast');
  if (!el) return;

  if (!toast) {
    el.classList.remove('is-visible');
    return;
  }

  el.textContent = toast.message;
  el.className = 'toast';
  el.classList.add(`toast--${toast.type}`);
  el.classList.add('is-visible');

  clearTimeout(el._timeout);
  el._timeout = setTimeout(() => {
    el.classList.remove('is-visible');
    app.update({ ui: { toast: null } });
  }, CONFIG.TOAST_DURATION);
}

function renderFileList(files, converting) {
  const listEl = document.getElementById('fileList');
  const itemsEl = document.getElementById('fileItems');
  const countEl = document.getElementById('fileCount');
  const footerEl = document.getElementById('converterFooter');

  if (!listEl || !itemsEl || !countEl || !footerEl) return;

  const hasFiles = files.length > 0;
  listEl.classList.toggle('is-visible', hasFiles);
  footerEl.classList.toggle('is-visible', hasFiles);
  countEl.textContent = files.length;

  if (!hasFiles) {
    itemsEl.innerHTML = '';
    return;
  }

  itemsEl.innerHTML = files
    .map(f => {
      const ext = getExtension(f.file.name);
      const icon = VIDEO_EXTENSIONS.includes(ext) ? '🎬' : '🎵';
      const statusLabels = {
        idle: '等待中',
        converting: '转换中...',
        done: '已完成',
        error: '失败',
      };

      let progressHTML = '';
      if (f.status === 'converting') {
        progressHTML = `
        <div class="file-item__progress">
          <div class="progress-bar">
            <div class="progress-bar__fill" style="width:${f.progress}%"></div>
          </div>
          <div class="progress-bar__text">${f.progress}%</div>
        </div>`;
      }

      let actionsHTML = '';
      if (f.status === 'done') {
        actionsHTML = `<button class="file-item__download" onclick="window._downloadById('${f.id}')">⬇ 下载</button>`;
      }
      if (f.status === 'error' && f.error) {
        actionsHTML = `<button class="file-item__retry" onclick="window._retryById('${f.id}')">🔄 重试</button>`;
      }

      const isDisabled = f.status === 'converting' ? 'disabled' : '';
      const formatOpts = OUTPUT_FORMATS.map(
        fmt =>
          `<option value="${fmt}" ${f.outputFormat === fmt ? 'selected' : ''}>${FORMAT_LABELS[fmt]}</option>`
      ).join('');

      const itemClass = [
        'file-item',
        f.status === 'done' ? 'is-complete' : '',
        f.status === 'error' ? 'is-error' : '',
      ]
        .filter(Boolean)
        .join(' ');

      return `
      <div class="${itemClass}">
        <span class="file-item__icon">${icon}</span>
        <div class="file-item__info">
          <div class="file-item__name" title="${escapeAttr(f.file.name)}">${escapeHTML(f.file.name)}</div>
          <div class="file-item__meta">
            <span>${formatSize(f.file.size)}</span>
            <span class="status-badge status-badge--${f.status}">${statusLabels[f.status]}</span>
            ${f.duration != null ? `<span>${(f.duration / 1000).toFixed(1)}s</span>` : ''}
          </div>
          ${f.status === 'error' && f.error ? `<div class="file-item__error-msg">${escapeHTML(f.error.message)}</div>` : ''}
          ${progressHTML}
        </div>
        <select class="file-item__format" onchange="window._changeFormat('${f.id}', this.value)" ${isDisabled}>
          ${formatOpts}
        </select>
        ${actionsHTML}
        <button class="file-item__remove" onclick="window._removeFile('${f.id}')" ${isDisabled}>🗑</button>
      </div>`;
    })
    .join('');
}

function renderLogPanel(visible, logs) {
  const panel = document.getElementById('logPanel');
  const body = document.getElementById('logPanelBody');
  if (!panel || !body) return;

  panel.classList.toggle('is-visible', visible);
  if (!visible) return;

  if (logs.length === 0) {
    body.innerHTML =
      '<div class="log-entry"><span class="log-entry__msg">暂无日志</span></div>';
    return;
  }

  body.innerHTML = logs
    .map(
      l => `
    <div class="log-entry">
      <span class="log-entry__time">${escapeHTML(l.time)}</span>
      <span class="log-entry__level log-entry__level--${l.level}">${l.level.toUpperCase()}</span>
      <span class="log-entry__msg">${escapeHTML(l.message)}</span>
    </div>`
    )
    .join('');

  body.scrollTop = body.scrollHeight;
}

function updateButtons() {
  const s = app.state;
  const btnConvert = document.getElementById('btnConvert');
  const btnDownloadAll = document.getElementById('btnDownloadAll');
  if (!btnConvert || !btnDownloadAll) return;

  const canConvert =
    s.files.length > 0 &&
    s.files.some(f => f.status !== 'done') &&
    s.engine.status === 'ready' &&
    !s.ui.converting;

  btnConvert.disabled = !canConvert;
  btnConvert.textContent = s.ui.converting ? '⏳ 转换中...' : '🚀 开始转换';

  const hasDone = s.files.some(f => f.status === 'done' && f.outputBlob);
  btnDownloadAll.disabled = !hasDone;
}

// ---- EventHandlers ----
function setupEventHandlers() {
  const dropZone = document.getElementById('dropZone');
  const fileInput = document.getElementById('fileInput');
  const globalFormat = document.getElementById('globalFormat');
  const globalQuality = document.getElementById('globalQuality');
  const btnConvert = document.getElementById('btnConvert');
  const btnDownloadAll = document.getElementById('btnDownloadAll');
  const btnClearAll = document.getElementById('btnClearAll');
  const engineIndicator = document.getElementById('engineIndicator');
  const btnCopyLogs = document.getElementById('btnCopyLogs');
  const btnProCTA = document.getElementById('btnProCTA');
  const faqList = document.getElementById('faqList');
  const nav = document.getElementById('nav');

  // Document-level drag prevention
  document.addEventListener('dragover', e => e.preventDefault());
  document.addEventListener('drop', e => e.preventDefault());

  // DropZone
  dropZone.addEventListener('click', () => fileInput.click());

  dropZone.addEventListener('dragover', e => {
    e.preventDefault();
    e.stopPropagation();
    dropZone.classList.add('is-dragover');
  });

  dropZone.addEventListener('dragleave', e => {
    e.preventDefault();
    e.stopPropagation();
    dropZone.classList.remove('is-dragover');
  });

  dropZone.addEventListener('drop', e => {
    e.preventDefault();
    e.stopPropagation();
    dropZone.classList.remove('is-dragover');
    if (e.dataTransfer.files.length) {
      handleAddFiles(e.dataTransfer.files);
    }
  });

  // File input
  fileInput.addEventListener('change', e => {
    if (e.target.files.length) {
      handleAddFiles(e.target.files);
    }
    fileInput.value = '';
  });

  // Global format change
  globalFormat.addEventListener('change', () => {
    const fmt = globalFormat.value;
    app.state.files.forEach(f => {
      if (f.status !== 'converting') {
        f.outputFormat = fmt;
        f.status = 'idle';
        f.progress = 0;
        f.error = null;
        f.outputBlob = null;
      }
    });
    app.update({ ui: { globalFormat: fmt } });
    render();
  });

  // Global quality change
  globalQuality.addEventListener('change', () => {
    app.update({ ui: { globalQuality: globalQuality.value } });
    app.state.files.forEach(f => {
      if (f.status !== 'converting' && f.status !== 'done') {
        f.status = 'idle';
        f.progress = 0;
      }
    });
    render();
  });

  // Convert
  btnConvert.addEventListener('click', startConversion);

  // Download all
  btnDownloadAll.addEventListener('click', async () => {
    const done = app.state.files.filter(
      f => f.status === 'done' && f.outputBlob
    );
    for (const f of done) {
      downloadBlob(f);
      await new Promise(r => setTimeout(r, 300));
    }
  });

  // Clear all
  btnClearAll.addEventListener('click', () => {
    app.state.files = [];
    render();
  });

  // Engine indicator click → toggle log panel
  engineIndicator.addEventListener('click', () => {
    const visible = !app.state.ui.showLogPanel;
    app.update({ ui: { showLogPanel: visible } });
  });

  // Click outside log panel → close
  document.addEventListener('click', e => {
    const logPanel = document.getElementById('logPanel');
    const indicator = document.getElementById('engineIndicator');
    if (
      app.state.ui.showLogPanel &&
      logPanel &&
      !logPanel.contains(e.target) &&
      !indicator.contains(e.target)
    ) {
      app.update({ ui: { showLogPanel: false } });
    }
  });

  // Copy logs
  btnCopyLogs.addEventListener('click', () => {
    const text = app.state.engine.logs
      .map(l => `[${l.time}] ${l.level.toUpperCase()}: ${l.message}`)
      .join('\n');
    navigator.clipboard.writeText(text).then(
      () => showToast('success', '日志已复制'),
      () => showToast('error', '复制失败')
    );
  });

  // Pro CTA
  btnProCTA.addEventListener('click', () => {
    showToast('warning', 'Pro 版即将上线，敬请期待！');
  });

  // FAQ toggle
  faqList.addEventListener('click', e => {
    const item = e.target.closest('.faq-item');
    if (!item) return;
    item.classList.toggle('is-open');
  });

  // Nav scroll effect
  window.addEventListener('scroll', () => {
    nav.classList.toggle('is-scrolled', window.scrollY > 50);
  });

  // Before unload warning
  window.addEventListener('beforeunload', e => {
    if (app.state.ui.converting) {
      e.preventDefault();
      e.returnValue = '转换进行中，确定离开吗？';
    }
  });
}

// ---- File handling ----
function handleAddFiles(newFiles) {
  EngineManager.load();

  const limit = app.state.limits.maxFiles;
  const available = limit - app.state.files.length;

  if (available <= 0) {
    showToast('warning', `免费版单次只能转换 ${limit} 个文件`);
    return;
  }

  const filesToAdd = Array.from(newFiles).slice(0, available);

  for (const file of filesToAdd) {
    const result = FileValidator.validate(file);
    if (!result.valid) {
      showToast('error', result.error.message);
      continue;
    }

    if (file.size > CONFIG.LARGE_FILE_THRESHOLD) {
      showToast('warning', '文件较大，转换可能需要一些时间');
    }

    const ext = getExtension(file.name);
    const isAudio = AUDIO_EXTENSIONS.includes(ext);

    app.state.files.push({
      id: generateId(),
      file,
      inputExt: ext,
      outputFormat: isAudio ? ext : 'mp3',
      quality: app.state.ui.globalQuality,
      status: 'idle',
      progress: 0,
      error: null,
      outputBlob: null,
      outputName: null,
      duration: null,
    });
  }

  render();
}

// ---- Conversion orchestration ----
async function startConversion() {
  if (!EngineManager.isLoaded) {
    showToast('warning', '引擎还在加载中，请稍候...');
    return;
  }

  const pending = app.state.files.filter(
    f => f.status !== 'done' && f.status !== 'converting'
  );
  if (pending.length === 0) return;

  app.update({ ui: { converting: true } });

  for (const f of pending) {
    await Converter.convert(f);
  }

  app.update({ ui: { converting: false } });

  const allDone = app.state.files.every(f => f.status === 'done');
  if (allDone) {
    showToast('success', '✅ 全部转换完成！');
  }
}

// ---- Toast helper ----
function showToast(type, message) {
  app.update({ ui: { toast: { type, message } } });
}

// ---- Global helpers (exposed for inline onclick handlers) ----
window._removeFile = function (id) {
  app.state.files = app.state.files.filter(f => f.id !== id);
  render();
};

window._changeFormat = function (id, fmt) {
  const f = app.state.files.find(f => f.id === id);
  if (f && f.status !== 'converting') {
    f.outputFormat = fmt;
    f.status = 'idle';
    f.progress = 0;
    f.error = null;
    f.outputBlob = null;
    render();
  }
};

window._downloadById = function (id) {
  const f = app.state.files.find(f => f.id === id);
  if (f) downloadBlob(f);
};

window._retryById = function (id) {
  const f = app.state.files.find(f => f.id === id);
  if (f && f.status === 'error') {
    f.status = 'idle';
    f.progress = 0;
    f.error = null;
    render();
    startConversion();
  }
};

// ---- Boot ----
function checkCompatibility() {
  const issues = [];

  if (typeof SharedArrayBuffer === 'undefined' || !crossOriginIsolated) {
    issues.push('SharedArrayBuffer 不可用（需要 COOP/COEP 头）');
  }

  if (typeof WebAssembly === 'undefined') {
    issues.push('WebAssembly 不支持');
  }

  if (typeof crypto?.randomUUID !== 'function') {
    issues.push('crypto.randomUUID 不支持');
  }

  if (issues.length > 0) {
    const banner = document.getElementById('compatBanner');
    if (banner) {
      banner.classList.remove('is-hidden');
      banner.textContent =
        '⚠️ 浏览器兼容性问题：' +
        issues.join('；') +
        '。请使用 Chrome 90+ / Edge 90+ / Firefox 90+ 并确保通过 HTTP 服务器打开。';
    }
    return false;
  }

  return true;
}

function initMarquee() {
  const inner = document.getElementById('marqueeInner');
  if (!inner) return;

  const tags = DISPLAY_FORMATS.map((label, i) => {
    const highlighted = i % 2 === 0 ? ' is-highlighted' : '';
    return `<span class="format-tag${highlighted}">${label}</span>`;
  }).join('');

  inner.innerHTML = tags + tags;
}

function boot() {
  if (!checkCompatibility()) {
    initMarquee();
    return;
  }

  initMarquee();
  setupEventHandlers();

  setTimeout(() => EngineManager.load(), 300);

  window.addEventListener('online', () => {
    showToast('info', '网络已恢复（本地转换无需网络）');
  });
  window.addEventListener('offline', () => {
    showToast('info', '网络已断开（本地转换仍可正常使用）');
  });
}

boot();
