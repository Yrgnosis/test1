# AudioConvert Pro 重写实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将单文件 958 行 HTML 重写为 index.html + style.css + app.js 三文件架构，集中状态管理 + 统一渲染 + 全防御错误处理。

**Architecture:** 三层分离 — HTML 纯结构、CSS 组件化样式、JS 模块化逻辑（AppState → EngineManager / FileValidator / Converter → UIRenderer → EventHandlers）。数据流：用户操作 → update(state) → render() → DOM。

**Tech Stack:** Vanilla HTML/CSS/JS (ES modules via `<script type="module">`), FFmpeg.wasm 0.12.10, Python HTTP server for COOP/COEP headers.

**验证方式:** 每个实现任务完成后运行 `python server.py` 并在浏览器手动验证核心路径。最终集成任务全面验证。

---

### Task 1: CSS — Design Tokens, Reset, Base & Utilities

**Files:**
- Create: `E:\audio-convert-pro\style.css`

- [ ] **Step 1: 写入 CSS 变量、Reset、Base 和 Utility classes**

文件位置: `E:\audio-convert-pro\style.css`

```css
/* ============================================================
   1. Design Tokens (CSS Custom Properties)
   ============================================================ */
:root {
  /* Neutral palette */
  --bg-primary: #0a0a0f;
  --bg-secondary: #12121a;
  --bg-card: #1a1a28;
  --bg-card-hover: #22223a;
  --border: #2a2a3a;
  --border-light: rgba(108, 92, 231, 0.12);

  /* Brand */
  --accent: #6c5ce7;
  --accent-glow: #a29bfe;
  --accent-2: #00cec9;
  --accent-2-glow: #81ecec;

  /* Semantic */
  --success: #00b894;
  --warning: #fdcb6e;
  --danger: #e17055;

  /* Text */
  --text-primary: #f0f0f5;
  --text-secondary: #a0a0b8;
  --text-muted: #6a6a80;

  /* Spacing scale */
  --space-xs: 4px;
  --space-sm: 8px;
  --space-md: 16px;
  --space-lg: 24px;
  --space-xl: 32px;
  --space-2xl: 48px;
  --space-3xl: 64px;

  /* Type scale */
  --text-xs: 12px;
  --text-sm: 13px;
  --text-base: 14px;
  --text-md: 16px;
  --text-lg: 18px;
  --text-xl: 20px;
  --text-2xl: 24px;
  --text-3xl: 28px;
  --text-4xl: 32px;
  --text-5xl: 42px;
  --text-6xl: 56px;

  /* Radius */
  --radius-sm: 8px;
  --radius: 12px;
  --radius-lg: 20px;
  --radius-full: 9999px;

  /* Shadows */
  --shadow-card: 0 4px 24px rgba(0, 0, 0, 0.3);
  --shadow-glow: 0 0 40px rgba(108, 92, 231, 0.12);
  --shadow-elevated: 0 8px 32px rgba(0, 0, 0, 0.45);

  /* Transitions */
  --ease-out: 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  --ease-spring: 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);

  /* Gradients */
  --gradient-hero: linear-gradient(160deg,
    #0a0a1a 0%,
    #120d30 30%,
    #1a1040 60%,
    #0a0a1a 100%);
  --gradient-card: linear-gradient(145deg, #1a1a28 0%, #1e1e32 100%);
  --gradient-accent: linear-gradient(135deg, var(--accent), var(--accent-glow));
  --gradient-text: linear-gradient(135deg, var(--accent-glow) 0%, var(--accent-2) 100%);
}

/* ============================================================
   2. Reset & Base
   ============================================================ */
*,
*::before,
*::after {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html {
  scroll-behavior: smooth;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC',
    'Microsoft YaHei', 'Helvetica Neue', sans-serif;
  background: var(--bg-primary);
  color: var(--text-primary);
  line-height: 1.6;
  overflow-x: hidden;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

a {
  color: inherit;
  text-decoration: none;
}

ul {
  list-style: none;
}

img,
svg {
  display: block;
  max-width: 100%;
}

button {
  font: inherit;
  cursor: pointer;
  border: none;
  background: none;
}

select {
  font: inherit;
}

/* ============================================================
   3. Utility Classes
   ============================================================ */
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 var(--space-xl);
}

.section {
  padding: var(--space-3xl) var(--space-xl);
  max-width: 1200px;
  margin: 0 auto;
}

.section-header {
  text-align: center;
  margin-bottom: var(--space-2xl);
}

.badge {
  display: inline-flex;
  align-items: center;
  gap: var(--space-sm);
  padding: 6px 16px;
  border-radius: var(--radius-full);
  background: rgba(108, 92, 231, 0.1);
  border: 1px solid rgba(108, 92, 231, 0.2);
  color: var(--accent-glow);
  font-size: var(--text-sm);
  font-weight: 600;
  margin-bottom: var(--space-md);
}

.section-title {
  font-size: var(--text-5xl);
  font-weight: 800;
  line-height: 1.2;
  margin-bottom: var(--space-md);
}

.section-subtitle {
  color: var(--text-secondary);
  font-size: var(--text-lg);
  max-width: 600px;
  margin: 0 auto;
}

.text-gradient {
  background: var(--gradient-text);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
```

- [ ] **Step 2: 验证 CSS 文件语法（无内联样式、无冲突）**

```bash
echo "CSS file created at E:/audio-convert-pro/style.css"
wc -l E:/audio-convert-pro/style.css
```

---

### Task 2: CSS — Navigation, Hero (wave + marquee), TrustBar

**Files:**
- Modify: `E:\audio-convert-pro\style.css` (append)

- [ ] **Step 1: 追加 Navigation、Hero、TrustBar 样式**

在 `style.css` 末尾追加：

```css
/* ============================================================
   4. Components — Navigation
   ============================================================ */
.nav {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  padding: var(--space-md) var(--space-xl);
  display: flex;
  align-items: center;
  justify-content: space-between;
  transition: background var(--ease-out), backdrop-filter var(--ease-out),
    border-color var(--ease-out);
  border-bottom: 1px solid transparent;
}

.nav.is-scrolled {
  background: rgba(10, 10, 15, 0.85);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-bottom-color: var(--border);
}

.nav__logo {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: var(--text-xl);
  font-weight: 700;
}

.nav__logo-icon {
  width: 36px;
  height: 36px;
  border-radius: var(--radius-sm);
  background: var(--accent);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: var(--text-lg);
}

.nav__links {
  display: flex;
  align-items: center;
  gap: var(--text-3xl);
}

.nav__links a {
  color: var(--text-secondary);
  font-size: var(--text-base);
  font-weight: 500;
  transition: color var(--ease-out);
}

.nav__links a:hover {
  color: var(--text-primary);
}

.nav__cta {
  padding: 10px 22px;
  border-radius: var(--radius-full);
  background: var(--accent);
  color: #fff;
  font-size: var(--text-base);
  font-weight: 600;
  transition: background var(--ease-out), box-shadow var(--ease-out);
}

.nav__cta:hover {
  background: var(--accent-glow);
  box-shadow: 0 0 24px rgba(108, 92, 231, 0.4);
}

/* ============================================================
   4. Components — Hero
   ============================================================ */
.hero {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--gradient-hero);
  position: relative;
  overflow: hidden;
  padding: 120px var(--space-xl) 80px;
}

.hero::before {
  content: '';
  position: absolute;
  top: 20%;
  left: 50%;
  width: 800px;
  height: 800px;
  border-radius: 50%;
  background: radial-gradient(
    circle,
    rgba(108, 92, 231, 0.1) 0%,
    rgba(0, 206, 201, 0.04) 40%,
    transparent 70%
  );
  transform: translate(-50%, -50%);
  pointer-events: none;
  animation: hero-pulse 6s ease-in-out infinite;
}

@keyframes hero-pulse {
  0%,
  100% {
    transform: translate(-50%, -50%) scale(1);
    opacity: 0.8;
  }
  50% {
    transform: translate(-50%, -50%) scale(1.18);
    opacity: 0.3;
  }
}

.hero__inner {
  text-align: center;
  max-width: 800px;
  position: relative;
  z-index: 1;
}

.hero__badge {
  display: inline-flex;
  align-items: center;
  gap: var(--space-sm);
  padding: 8px 18px;
  border-radius: var(--radius-full);
  background: rgba(108, 92, 231, 0.1);
  border: 1px solid rgba(108, 92, 231, 0.25);
  color: var(--accent-glow);
  font-size: var(--text-sm);
  font-weight: 600;
  margin-bottom: var(--text-3xl);
}

.hero__badge-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--success);
  animation: dot-blink 1.5s ease-in-out infinite;
}

@keyframes dot-blink {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.3;
  }
}

.hero__title {
  font-size: var(--text-6xl);
  font-weight: 900;
  line-height: 1.15;
  margin-bottom: var(--space-lg);
  letter-spacing: -1px;
}

.hero__desc {
  color: var(--text-secondary);
  font-size: var(--text-lg);
  max-width: 560px;
  margin: 0 auto 36px;
}

.hero__actions {
  display: flex;
  gap: var(--space-md);
  justify-content: center;
  flex-wrap: wrap;
}

.btn {
  display: inline-flex;
  align-items: center;
  gap: var(--space-sm);
  padding: 14px var(--space-xl);
  border-radius: var(--radius-full);
  font-size: var(--text-md);
  font-weight: 600;
  cursor: pointer;
  transition: all var(--ease-out);
  white-space: nowrap;
}

.btn--primary {
  background: var(--accent);
  color: #fff;
}

.btn--primary:hover {
  background: var(--accent-glow);
  box-shadow: 0 0 30px rgba(108, 92, 231, 0.5);
  transform: translateY(-2px);
}

.btn--secondary {
  background: transparent;
  color: var(--text-primary);
  border: 1px solid var(--border);
}

.btn--secondary:hover {
  border-color: var(--accent);
  background: rgba(108, 92, 231, 0.05);
}

/* Wave animation */
.hero__wave {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 3px;
  height: 48px;
  margin-top: var(--space-2xl);
}

.hero__wave .bar {
  width: 4px;
  border-radius: 2px;
  background: var(--accent);
  animation: wave-bounce 1.4s ease-in-out infinite;
}

@keyframes wave-bounce {
  0%,
  100% {
    transform: scaleY(0.45);
    opacity: 0.45;
  }
  50% {
    transform: scaleY(1);
    opacity: 1;
  }
}

.hero__wave .bar:nth-child(1) { height: 20px; animation-delay: 0s; }
.hero__wave .bar:nth-child(2) { height: 32px; animation-delay: 0.11s; }
.hero__wave .bar:nth-child(3) { height: 24px; animation-delay: 0.22s; }
.hero__wave .bar:nth-child(4) { height: 40px; animation-delay: 0.33s; }
.hero__wave .bar:nth-child(5) { height: 28px; animation-delay: 0.44s; }
.hero__wave .bar:nth-child(6) { height: 36px; animation-delay: 0.55s; }
.hero__wave .bar:nth-child(7) { height: 22px; animation-delay: 0.66s; }
.hero__wave .bar:nth-child(8) { height: 34px; animation-delay: 0.77s; }
.hero__wave .bar:nth-child(9) { height: 26px; animation-delay: 0.88s; }
.hero__wave .bar:nth-child(10) { height: 38px; animation-delay: 0.99s; }
.hero__wave .bar:nth-child(11) { height: 20px; animation-delay: 1.1s; }
.hero__wave .bar:nth-child(12) { height: 30px; animation-delay: 1.21s; }

/* Format marquee */
.format-marquee {
  margin-top: var(--space-xl);
  overflow: hidden;
  mask-image: linear-gradient(
    90deg,
    transparent,
    #000 20%,
    #000 80%,
    transparent
  );
  -webkit-mask-image: linear-gradient(
    90deg,
    transparent,
    #000 20%,
    #000 80%,
    transparent
  );
}

.format-marquee__inner {
  display: flex;
  gap: 40px;
  animation: marquee-scroll 24s linear infinite;
  width: max-content;
}

@keyframes marquee-scroll {
  0% { transform: translateX(0); }
  100% { transform: translateX(-50%); }
}

.format-tag {
  padding: 8px 20px;
  border-radius: var(--radius-full);
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid var(--border);
  color: var(--text-muted);
  font-size: var(--text-sm);
  font-weight: 600;
  white-space: nowrap;
  transition: all var(--ease-out);
}

.format-tag.is-highlighted {
  color: var(--accent-glow);
  border-color: var(--accent);
  background: rgba(108, 92, 231, 0.08);
}

/* ============================================================
   4. Components — TrustBar
   ============================================================ */
.trust-bar {
  border-top: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
  background: var(--bg-secondary);
  padding: var(--space-lg) var(--space-xl);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 60px;
  flex-wrap: wrap;
}

.trust-item {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--text-secondary);
  font-size: var(--text-base);
  font-weight: 500;
}

.trust-item__icon {
  font-size: var(--text-xl);
}
```

---

### Task 3: CSS — Converter (DropZone, FileList, ProgressBar, Actions)

**Files:**
- Modify: `E:\audio-convert-pro\style.css` (append)

- [ ] **Step 1: 追加 Converter 全部组件样式**

```css
/* ============================================================
   4. Components — Converter
   ============================================================ */
.converter-section {
  background: var(--bg-secondary);
}

.converter {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  overflow: hidden;
  box-shadow: var(--shadow-card);
}

/* DropZone */
.dropzone {
  padding: var(--space-2xl) var(--space-xl);
  text-align: center;
  border-bottom: 1px solid var(--border);
  cursor: pointer;
  transition: background var(--ease-out), border-color var(--ease-out);
  position: relative;
}

.dropzone:hover,
.dropzone.is-dragover {
  background: rgba(108, 92, 231, 0.03);
  border-color: var(--accent);
}

.dropzone__icon {
  font-size: var(--space-2xl);
  margin-bottom: var(--space-md);
}

.dropzone__title {
  font-size: var(--text-xl);
  margin-bottom: 6px;
}

.dropzone__hint {
  color: var(--text-muted);
  font-size: var(--text-base);
}

.dropzone__limit {
  margin-top: var(--space-sm);
  font-size: var(--text-xs);
  color: var(--text-muted);
}

.dropzone input[type='file'] {
  display: none;
}

/* FileList */
.file-list {
  padding: var(--space-md) var(--space-lg);
  display: none;
}

.file-list.is-visible {
  display: block;
}

.file-list__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: var(--space-md);
  border-bottom: 1px solid var(--border);
  margin-bottom: var(--space-md);
}

.file-list__header-label {
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--text-muted);
}

.file-list__count {
  color: var(--accent-glow);
}

.file-list__clear {
  font-size: var(--text-xs);
  padding: 6px 14px;
  border: 1px solid var(--border);
  border-radius: var(--radius-full);
  color: var(--text-muted);
  background: transparent;
  transition: all var(--ease-out);
}

.file-list__clear:hover {
  color: var(--danger);
  border-color: rgba(225, 112, 85, 0.3);
  background: rgba(225, 112, 85, 0.05);
}

.file-list__items {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

/* FileItem */
.file-item {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  padding: var(--space-md);
  border-radius: var(--radius-sm);
  background: var(--bg-secondary);
  transition: background var(--ease-out);
}

.file-item:hover {
  background: var(--bg-card-hover);
}

.file-item.is-complete {
  border-left: 3px solid var(--success);
}

.file-item.is-error {
  border-left: 3px solid var(--danger);
  background: rgba(225, 112, 85, 0.03);
}

.file-item__icon {
  font-size: var(--text-2xl);
  flex-shrink: 0;
}

.file-item__info {
  flex: 1;
  min-width: 0;
}

.file-item__name {
  font-size: var(--text-base);
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.file-item__meta {
  font-size: var(--text-xs);
  color: var(--text-muted);
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  margin-top: 2px;
}

/* Status badges */
.status-badge {
  font-size: 11px;
  font-weight: 600;
  padding: 3px 10px;
  border-radius: var(--radius-full);
  white-space: nowrap;
}

.status-badge--idle {
  background: rgba(160, 160, 184, 0.1);
  color: var(--text-muted);
}

.status-badge--converting {
  background: rgba(108, 92, 231, 0.15);
  color: var(--accent-glow);
}

.status-badge--done {
  background: rgba(0, 184, 148, 0.15);
  color: var(--success);
}

.status-badge--error {
  background: rgba(225, 112, 85, 0.15);
  color: var(--danger);
}

/* ProgressBar */
.file-item__progress {
  flex: 1;
  min-width: 80px;
}

.progress-bar {
  height: 6px;
  border-radius: 3px;
  background: var(--border);
  overflow: hidden;
}

.progress-bar__fill {
  height: 100%;
  border-radius: 3px;
  background: var(--gradient-accent);
  transition: width 0.3s ease;
  width: 0%;
}

.progress-bar__fill.is-complete {
  background: var(--success);
}

.progress-bar__fill.is-error {
  background: var(--danger);
}

.progress-bar__text {
  font-size: 11px;
  color: var(--text-muted);
  margin-top: var(--space-xs);
}

/* Format select inside file item */
.file-item__format {
  padding: 8px 12px;
  border-radius: var(--radius-sm);
  background: var(--bg-card);
  color: var(--text-primary);
  border: 1px solid var(--border);
  font-size: var(--text-sm);
  cursor: pointer;
  outline: none;
  transition: border-color var(--ease-out);
}

.file-item__format:focus {
  border-color: var(--accent);
}

.file-item__format:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

/* File item remove button */
.file-item__remove {
  padding: 6px 10px;
  border-radius: var(--radius-sm);
  border: 1px solid transparent;
  color: var(--text-muted);
  font-size: var(--text-md);
  transition: all var(--ease-out);
  flex-shrink: 0;
}

.file-item__remove:hover {
  color: var(--danger);
  border-color: rgba(225, 112, 85, 0.3);
  background: rgba(225, 112, 85, 0.05);
}

.file-item__remove:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

/* Download button */
.file-item__download {
  font-size: var(--text-xs);
  padding: 6px 14px;
  border-radius: var(--radius-full);
  border: 1px solid var(--border);
  color: var(--text-primary);
  background: transparent;
  font-weight: 600;
  transition: all var(--ease-out);
  white-space: nowrap;
}

.file-item__download:hover {
  border-color: var(--accent);
  background: rgba(108, 92, 231, 0.05);
}

/* Error message in file item */
.file-item__error-msg {
  font-size: 11px;
  color: var(--danger);
  margin-top: 2px;
}

/* Retry button */
.file-item__retry {
  font-size: var(--text-xs);
  padding: 4px 12px;
  border-radius: var(--radius-full);
  background: rgba(225, 112, 85, 0.1);
  color: var(--danger);
  border: 1px solid rgba(225, 112, 85, 0.2);
  font-weight: 600;
  transition: all var(--ease-out);
  white-space: nowrap;
}

.file-item__retry:hover {
  background: rgba(225, 112, 85, 0.2);
}

/* Converter footer */
.converter-footer {
  padding: var(--space-md) var(--space-lg);
  border-top: 1px solid var(--border);
  display: none;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-md);
  flex-wrap: wrap;
  background: var(--bg-secondary);
}

.converter-footer.is-visible {
  display: flex;
}

.converter-footer__global {
  display: flex;
  align-items: center;
  gap: var(--space-md);
}

.converter-footer__global label {
  font-size: var(--text-sm);
  color: var(--text-muted);
  font-weight: 500;
}

.converter-footer__global select {
  padding: 8px 14px;
  border-radius: var(--radius-sm);
  background: var(--bg-card);
  color: var(--text-primary);
  border: 1px solid var(--border);
  font-size: var(--text-sm);
  cursor: pointer;
  outline: none;
  transition: border-color var(--ease-out);
}

.converter-footer__global select:focus {
  border-color: var(--accent);
}

.converter-footer__actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.btn--convert {
  background: var(--accent);
  color: #fff;
  padding: 12px 28px;
  border-radius: var(--radius-full);
  font-size: 15px;
  font-weight: 600;
  transition: all var(--ease-out);
}

.btn--convert:hover:not(:disabled) {
  background: var(--accent-glow);
  box-shadow: 0 0 24px rgba(108, 92, 231, 0.4);
}

.btn--convert:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.btn--download-all {
  background: transparent;
  color: var(--text-primary);
  border: 1px solid var(--border);
  padding: 12px 24px;
  border-radius: var(--radius-full);
  font-size: var(--text-base);
  font-weight: 600;
  transition: all var(--ease-out);
}

.btn--download-all:hover:not(:disabled) {
  border-color: var(--accent);
  background: rgba(108, 92, 231, 0.05);
}

.btn--download-all:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
```

---

### Task 4: CSS — BentoGrid, Steps, Pricing, FAQ, Footer, Toast, EngineIndicator

**Files:**
- Modify: `E:\audio-convert-pro\style.css` (append)

- [ ] **Step 1: 追加剩余组件样式**

```css
/* ============================================================
   4. Components — BentoGrid
   ============================================================ */
.bento-grid {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr;
  grid-template-rows: auto auto;
  gap: var(--space-md);
}

.bento-card {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: var(--text-3xl);
  transition: border-color var(--ease-out), box-shadow var(--ease-out);
}

.bento-card:hover {
  border-color: rgba(108, 92, 231, 0.3);
  box-shadow: var(--shadow-glow);
}

.bento-card--span-row {
  grid-row: span 2;
}

.bento-card__icon {
  width: 44px;
  height: 44px;
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  margin-bottom: var(--space-md);
}

.bento-card__icon--purple {
  background: rgba(108, 92, 231, 0.15);
}

.bento-card__icon--teal {
  background: rgba(0, 206, 201, 0.15);
}

.bento-card__icon--green {
  background: rgba(0, 184, 148, 0.15);
}

.bento-card__icon--yellow {
  background: rgba(253, 203, 110, 0.15);
}

.bento-card__icon--orange {
  background: rgba(225, 112, 85, 0.15);
}

.bento-card__title {
  font-size: var(--text-lg);
  margin-bottom: var(--space-sm);
}

.bento-card__desc {
  color: var(--text-secondary);
  font-size: var(--text-base);
  line-height: 1.7;
}

/* ============================================================
   4. Components — Steps
   ============================================================ */
.steps {
  display: flex;
  gap: var(--space-xl);
}

.step {
  flex: 1;
  text-align: center;
  position: relative;
  padding: var(--space-xl) var(--space-lg);
  border-radius: var(--radius);
  background: var(--bg-card);
  border: 1px solid var(--border);
}

.step__num {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: var(--accent);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: var(--text-xl);
  font-weight: 700;
  margin: 0 auto var(--space-md);
}

.step__title {
  margin-bottom: 6px;
}

.step__desc {
  color: var(--text-secondary);
  font-size: var(--text-base);
}

.step__arrow {
  position: absolute;
  right: -22px;
  top: 50%;
  font-size: var(--text-2xl);
  color: var(--text-muted);
  transform: translateY(-50%);
}

/* ============================================================
   4. Components — Pricing
   ============================================================ */
.pricing-grid {
  display: flex;
  gap: var(--space-lg);
  justify-content: center;
  align-items: stretch;
}

.pricing-card {
  flex: 1;
  max-width: 400px;
  padding: 36px;
  border-radius: var(--radius-lg);
  background: var(--bg-card);
  border: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  transition: all var(--ease-out);
  position: relative;
}

.pricing-card--pro {
  border-color: var(--accent);
  box-shadow: 0 0 48px rgba(108, 92, 231, 0.12);
}

.pricing-card__tag {
  position: absolute;
  top: -12px;
  left: 50%;
  transform: translateX(-50%);
  padding: 4px 16px;
  border-radius: var(--radius-full);
  background: var(--accent);
  color: #fff;
  font-size: var(--text-xs);
  font-weight: 700;
}

.pricing-card__title {
  font-size: 22px;
  margin-bottom: var(--space-sm);
}

.pricing-card__price {
  font-size: var(--space-2xl);
  font-weight: 900;
  margin: var(--space-md) 0 var(--space-xs);
}

.pricing-card__price-unit {
  font-size: var(--text-md);
  color: var(--text-muted);
  font-weight: 400;
}

.pricing-card__sub {
  color: var(--text-muted);
  font-size: var(--text-sm);
  margin-bottom: var(--space-lg);
}

.pricing-card__features {
  flex: 1;
}

.pricing-card__features li {
  padding: 10px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.04);
  color: var(--text-secondary);
  font-size: var(--text-base);
}

.pricing-card__features li::before {
  content: '✓ ';
  color: var(--success);
  font-weight: 700;
  margin-right: 6px;
}

.pricing-card .btn {
  margin-top: var(--space-lg);
  width: 100%;
  text-align: center;
  justify-content: center;
}

/* ============================================================
   4. Components — FAQ
   ============================================================ */
.faq-list {
  max-width: 800px;
  margin: 0 auto;
}

.faq-item {
  border-bottom: 1px solid var(--border);
  padding: var(--space-lg) 0;
  cursor: pointer;
}

.faq-item__question {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 17px;
  font-weight: 600;
}

.faq-item__arrow {
  font-size: var(--text-base);
  color: var(--text-muted);
  transition: transform var(--ease-out);
}

.faq-item.is-open .faq-item__arrow {
  transform: rotate(180deg);
}

.faq-item__answer {
  color: var(--text-secondary);
  font-size: var(--text-base);
  line-height: 1.7;
  max-height: 0;
  overflow: hidden;
  transition: max-height 0.35s ease, padding-top 0.35s ease;
}

.faq-item.is-open .faq-item__answer {
  max-height: 300px;
  padding-top: var(--space-md);
}

/* ============================================================
   4. Components — Footer
   ============================================================ */
.footer {
  border-top: 1px solid var(--border);
  padding: var(--space-2xl) var(--space-xl) var(--space-lg);
  text-align: center;
  color: var(--text-muted);
  font-size: var(--text-sm);
}

.footer__links {
  display: flex;
  gap: var(--space-xl);
  justify-content: center;
  margin-bottom: var(--space-lg);
  flex-wrap: wrap;
}

.footer__links a {
  color: var(--text-muted);
  transition: color var(--ease-out);
}

.footer__links a:hover {
  color: var(--text-primary);
}

/* ============================================================
   4. Components — Toast
   ============================================================ */
.toast {
  position: fixed;
  top: var(--space-lg);
  left: 50%;
  transform: translateX(-50%) translateY(-12px);
  z-index: 10000;
  padding: 14px 28px;
  border-radius: var(--radius-full);
  background: var(--bg-card);
  border: 1px solid var(--border);
  color: var(--text-primary);
  font-size: var(--text-base);
  font-weight: 600;
  box-shadow: var(--shadow-elevated);
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.toast.is-visible {
  opacity: 1;
  transform: translateX(-50%) translateY(0);
}

.toast--success {
  border-color: var(--success);
  color: var(--success);
}

.toast--warning {
  border-color: var(--warning);
  color: var(--warning);
}

.toast--error {
  border-color: var(--danger);
  color: var(--danger);
}

/* ============================================================
   4. Components — EngineIndicator (bottom-right pill)
   ============================================================ */
.engine-indicator {
  display: none;
  position: fixed;
  bottom: var(--space-lg);
  right: var(--space-lg);
  z-index: 999;
  padding: 10px 18px;
  border-radius: var(--radius-full);
  background: var(--bg-card);
  border: 1px solid var(--border);
  box-shadow: var(--shadow-elevated);
  align-items: center;
  gap: 10px;
  font-size: var(--text-sm);
  font-weight: 500;
  max-width: 320px;
  cursor: pointer;
  transition: all var(--ease-out);
  user-select: none;
}

.engine-indicator.is-visible {
  display: flex;
}

.engine-indicator.is-ready {
  border-color: var(--success);
  background: rgba(0, 184, 148, 0.06);
}

.engine-indicator.is-retrying {
  border-color: var(--warning);
}

.engine-indicator.is-error {
  border-color: var(--danger);
}

.engine-indicator__dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
  background: var(--accent);
}

.engine-indicator__dot--loading {
  animation: dot-pulse 1.2s ease-in-out infinite;
}

.engine-indicator__dot--ready {
  background: var(--success);
  animation: none;
}

.engine-indicator__dot--retrying {
  background: var(--warning);
  animation: dot-pulse 0.8s ease-in-out infinite;
}

.engine-indicator__dot--error {
  background: var(--danger);
  animation: none;
}

@keyframes dot-pulse {
  0%,
  100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.3;
    transform: scale(0.6);
  }
}

.engine-indicator__text {
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Log panel (expanded from engine indicator click) */
.log-panel {
  display: none;
  position: fixed;
  bottom: 80px;
  right: var(--space-lg);
  z-index: 998;
  width: 380px;
  max-height: 320px;
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  box-shadow: var(--shadow-elevated);
  overflow: hidden;
  flex-direction: column;
}

.log-panel.is-visible {
  display: flex;
}

.log-panel__header {
  padding: var(--space-md);
  border-bottom: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: var(--text-sm);
  font-weight: 600;
}

.log-panel__copy {
  font-size: var(--text-xs);
  padding: 4px 12px;
  border-radius: var(--radius-full);
  border: 1px solid var(--border);
  color: var(--text-muted);
  transition: all var(--ease-out);
}

.log-panel__copy:hover {
  border-color: var(--accent);
  color: var(--text-primary);
}

.log-panel__body {
  flex: 1;
  overflow-y: auto;
  padding: var(--space-sm) var(--space-md);
  font-family: 'SF Mono', 'Cascadia Code', 'Consolas', monospace;
  font-size: 11px;
  line-height: 1.6;
}

.log-entry {
  padding: 2px 0;
  display: flex;
  gap: var(--space-sm);
}

.log-entry__time {
  color: var(--text-muted);
  flex-shrink: 0;
}

.log-entry__level {
  font-weight: 700;
  flex-shrink: 0;
  width: 36px;
}

.log-entry__level--info { color: var(--accent-2); }
.log-entry__level--warn { color: var(--warning); }
.log-entry__level--error { color: var(--danger); }

.log-entry__msg {
  color: var(--text-secondary);
  word-break: break-all;
}
```

---

### Task 5: CSS — States & Responsive

**Files:**
- Modify: `E:\audio-convert-pro\style.css` (append)

- [ ] **Step 1: 追加状态类与响应式断点**

```css
/* ============================================================
   5. States & Modifiers
   ============================================================ */
.is-hidden {
  display: none !important;
}

.is-disabled {
  opacity: 0.4;
  pointer-events: none;
}

/* ============================================================
   6. Responsive
   ============================================================ */
@media (max-width: 1024px) {
  :root {
    --text-5xl: 36px;
    --text-6xl: 44px;
  }

  .bento-grid {
    grid-template-columns: 1fr 1fr;
  }

  .bento-card--span-row {
    grid-row: span 1;
    grid-column: span 2;
  }
}

@media (max-width: 768px) {
  :root {
    --text-5xl: 28px;
    --text-6xl: 32px;
  }

  .section {
    padding: 60px var(--space-md);
  }

  .nav__links {
    display: none;
  }

  .hero__title {
    font-size: var(--text-4xl);
  }

  .hero__desc {
    font-size: 15px;
  }

  .bento-grid {
    grid-template-columns: 1fr;
  }

  .bento-card--span-row {
    grid-column: span 1;
  }

  .steps {
    flex-direction: column;
  }

  .step__arrow {
    display: none;
  }

  .pricing-grid {
    flex-direction: column;
    align-items: center;
  }

  .pricing-card {
    max-width: 100%;
  }

  .trust-bar {
    gap: var(--space-lg);
  }

  .converter-footer {
    flex-direction: column;
    align-items: stretch;
  }

  .converter-footer__global {
    justify-content: center;
    flex-wrap: wrap;
  }

  .converter-footer__actions {
    justify-content: center;
  }

  .file-item {
    flex-wrap: wrap;
    gap: var(--space-sm);
  }

  .log-panel {
    width: calc(100vw - var(--space-xl) * 2);
    right: var(--space-md);
    left: var(--space-md);
  }

  .engine-indicator {
    right: var(--space-md);
    bottom: var(--space-md);
    max-width: calc(100vw - var(--space-xl) * 2);
  }
}
```

- [ ] **Step 2: 验证 CSS 文件完整性**

```bash
echo "CSS lines:"
wc -l E:/audio-convert-pro/style.css
echo "Sections:"
grep -c "^\." E:/audio-convert-pro/style.css
```

---

### Task 6: HTML — 完整结构标记

**Files:**
- Create: `E:\audio-convert-pro\index_new.html` (新文件，构建完成后替换原文件)

- [ ] **Step 1: 写入完整 HTML 结构**

文件位置: `E:\audio-convert-pro\index_new.html`

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>AudioConvert Pro — 毫秒级音频转换，零上传，纯本地</title>
  <meta name="description" content="纯浏览器端音频格式转换工具，支持 MP3/WAV/FLAC/AAC/OGG/M4A/WMA/AIFF 互转，视频提取音频，批量处理。文件不上传服务器，隐私安全。">
  <link rel="stylesheet" href="style.css">
</head>
<body>

  <!-- Compatibility Banner -->
  <div id="compatBanner" class="is-hidden" style="background:var(--danger);color:#fff;text-align:center;padding:12px;font-size:13px;position:fixed;top:0;left:0;right:0;z-index:10001;">
    ⚠️ 你的浏览器不支持此应用所需的特性，请使用 Chrome 90+ / Edge 90+ / Firefox 90+ 打开。
  </div>

  <!-- Engine Indicator -->
  <div class="engine-indicator" id="engineIndicator">
    <span class="engine-indicator__dot engine-indicator__dot--loading" id="engineDot"></span>
    <span class="engine-indicator__text" id="engineText">引擎准备中...</span>
  </div>

  <!-- Log Panel -->
  <div class="log-panel" id="logPanel">
    <div class="log-panel__header">
      <span>📋 引擎日志</span>
      <button class="log-panel__copy" id="btnCopyLogs">复制全部</button>
    </div>
    <div class="log-panel__body" id="logPanelBody"></div>
  </div>

  <!-- Toast -->
  <div class="toast" id="toast"></div>

  <!-- Navigation -->
  <nav class="nav" id="nav">
    <a href="#" class="nav__logo">
      <span class="nav__logo-icon">🎵</span>
      AudioConvert Pro
    </a>
    <ul class="nav__links">
      <li><a href="#converter">转换工具</a></li>
      <li><a href="#features">功能亮点</a></li>
      <li><a href="#pricing">价格</a></li>
      <li><a href="#faq">FAQ</a></li>
    </ul>
    <a href="#converter" class="nav__cta">立即转换</a>
  </nav>

  <!-- Hero -->
  <section class="hero">
    <div class="hero__inner">
      <div class="hero__badge">
        <span class="hero__badge-dot"></span> 🚀 纯本地转换 · 零文件上传
      </div>
      <h1 class="hero__title">
        毫秒级音频转换<br><span class="text-gradient">零上传，纯本地</span>
      </h1>
      <p class="hero__desc">
        基于 WebAssembly 的浏览器端音频转换引擎。你的文件从不上传任何服务器，所有处理在你的设备上完成。隐私、安全、飞速。
      </p>
      <div class="hero__actions">
        <a href="#converter" class="btn btn--primary">⚡ 立即开始转换</a>
        <a href="#features" class="btn btn--secondary">查看功能亮点 →</a>
      </div>
      <div class="hero__wave" aria-hidden="true">
        <span class="bar"></span><span class="bar"></span><span class="bar"></span>
        <span class="bar"></span><span class="bar"></span><span class="bar"></span>
        <span class="bar"></span><span class="bar"></span><span class="bar"></span>
        <span class="bar"></span><span class="bar"></span><span class="bar"></span>
      </div>
      <div class="format-marquee" aria-hidden="true">
        <div class="format-marquee__inner" id="marqueeInner">
          <!-- Populated by JS for DRY -->
        </div>
      </div>
    </div>
  </section>

  <!-- Trust Bar -->
  <div class="trust-bar">
    <div class="trust-item"><span class="trust-item__icon">🔒</span> 纯本地处理 · 零上传</div>
    <div class="trust-item"><span class="trust-item__icon">🎛️</span> 支持 10+ 音频格式</div>
    <div class="trust-item"><span class="trust-item__icon">⚡</span> WebAssembly 原生速度</div>
    <div class="trust-item"><span class="trust-item__icon">🆓</span> 免费使用</div>
  </div>

  <!-- Converter -->
  <section class="section converter-section" id="converter">
    <div class="section-header">
      <span class="badge">🎧 核心工具</span>
      <h2 class="section-title">拖入文件，即刻转换</h2>
      <p class="section-subtitle">支持音频互转、视频提取音频、批量处理</p>
    </div>

    <div class="converter">
      <!-- DropZone -->
      <div class="dropzone" id="dropZone">
        <div class="dropzone__icon">📂</div>
        <h3 class="dropzone__title">拖拽音频/视频文件到此处</h3>
        <p class="dropzone__hint">或点击上传 · 支持 MP3, WAV, FLAC, AAC, OGG, M4A, WMA, AIFF, MP4, MKV 等</p>
        <p class="dropzone__limit">免费版单次转换 1 个文件</p>
        <input type="file" id="fileInput" multiple accept="audio/*,video/*,.mp3,.wav,.flac,.aac,.ogg,.m4a,.wma,.aiff,.mp4,.mkv,.avi,.mov,.webm">
      </div>

      <!-- FileList -->
      <div class="file-list" id="fileList">
        <div class="file-list__header">
          <span class="file-list__header-label">已添加 <span class="file-list__count" id="fileCount">0</span> 个文件</span>
          <button class="file-list__clear" id="btnClearAll">清除全部</button>
        </div>
        <div class="file-list__items" id="fileItems"></div>
      </div>

      <!-- Footer -->
      <div class="converter-footer" id="converterFooter">
        <div class="converter-footer__global">
          <label for="globalFormat">统一输出格式：</label>
          <select id="globalFormat">
            <option value="mp3">MP3</option>
            <option value="wav">WAV</option>
            <option value="flac">FLAC</option>
            <option value="aac">AAC</option>
            <option value="ogg">OGG</option>
            <option value="m4a">M4A</option>
            <option value="wma">WMA</option>
            <option value="aiff">AIFF</option>
          </select>
          <label for="globalQuality">质量：</label>
          <select id="globalQuality">
            <option value="high">高 (320kbps / 无损)</option>
            <option value="medium" selected>标准 (192kbps)</option>
            <option value="low">经济 (128kbps)</option>
          </select>
        </div>
        <div class="converter-footer__actions">
          <button class="btn--download-all" id="btnDownloadAll" disabled>📦 打包下载全部</button>
          <button class="btn--convert" id="btnConvert" disabled>🚀 开始转换</button>
        </div>
      </div>
    </div>
  </section>

  <!-- Features Bento Grid -->
  <section class="section" id="features">
    <div class="section-header">
      <span class="badge">✨ 功能亮点</span>
      <h2 class="section-title">为什么选择 AudioConvert Pro？</h2>
      <p class="section-subtitle">每一个功能都为隐私、速度和体验而设计</p>
    </div>

    <div class="bento-grid">
      <div class="bento-card bento-card--span-row">
        <div class="bento-card__icon bento-card__icon--purple">🔒</div>
        <h4 class="bento-card__title">隐私安全，零上传</h4>
        <p class="bento-card__desc">
          所有音频转换在你的浏览器本地完成。采用 WebAssembly 技术，文件数据不会离开你的设备，不会被上传到任何服务器。即使断网也能正常使用，你的音乐文件始终在你的掌控之中。
        </p>
      </div>
      <div class="bento-card">
        <div class="bento-card__icon bento-card__icon--teal">⚡</div>
        <h4 class="bento-card__title">闪电般速度</h4>
        <p class="bento-card__desc">基于 FFmpeg WebAssembly 引擎，原生级性能。MP3 文件 3 秒内完成转换。</p>
      </div>
      <div class="bento-card">
        <div class="bento-card__icon bento-card__icon--green">🎛️</div>
        <h4 class="bento-card__title">10+ 格式全覆盖</h4>
        <p class="bento-card__desc">MP3 / WAV / FLAC / AAC / OGG / M4A / WMA / AIFF 互转，满足所有场景需求。</p>
      </div>
      <div class="bento-card">
        <div class="bento-card__icon bento-card__icon--yellow">🎬</div>
        <h4 class="bento-card__title">视频提取音频</h4>
        <p class="bento-card__desc">支持 MP4、MKV、AVI、MOV、WebM 等视频格式，一键提取纯净音频轨道。</p>
      </div>
      <div class="bento-card">
        <div class="bento-card__icon bento-card__icon--orange">📦</div>
        <h4 class="bento-card__title">批量处理 + 打包下载</h4>
        <p class="bento-card__desc">Pro 版支持一次添加多个文件同时转换，完成后一键打包下载所有结果。</p>
      </div>
    </div>
  </section>

  <!-- How It Works -->
  <section class="section" style="background:var(--bg-secondary);">
    <div class="section-header">
      <span class="badge">🚀 三步完成</span>
      <h2 class="section-title">简单到只需要拖拽</h2>
    </div>
    <div class="steps">
      <div class="step">
        <div class="step__num">1</div>
        <h4 class="step__title">拖入文件</h4>
        <p class="step__desc">将音频或视频文件拖到上传区，或点击选择文件</p>
        <span class="step__arrow" aria-hidden="true">→</span>
      </div>
      <div class="step">
        <div class="step__num">2</div>
        <h4 class="step__title">选择格式</h4>
        <p class="step__desc">选择你想要的输出格式和质量等级</p>
        <span class="step__arrow" aria-hidden="true">→</span>
      </div>
      <div class="step">
        <div class="step__num">3</div>
        <h4 class="step__title">下载结果</h4>
        <p class="step__desc">点击转换，完成后自动下载或打包下载</p>
      </div>
    </div>
  </section>

  <!-- Pricing -->
  <section class="section" id="pricing">
    <div class="section-header">
      <span class="badge">💎 价格方案</span>
      <h2 class="section-title">选择适合你的方案</h2>
      <p class="section-subtitle">免费版即可体验核心功能，Pro 版解锁全部能力</p>
    </div>
    <div class="pricing-grid">
      <div class="pricing-card">
        <h3 class="pricing-card__title">🆓 免费版</h3>
        <div class="pricing-card__price">¥0<span class="pricing-card__price-unit">/永久</span></div>
        <p class="pricing-card__sub">适合偶尔使用</p>
        <ul class="pricing-card__features">
          <li>单次 1 个文件转换</li>
          <li>标准质量输出</li>
          <li>单个文件上限 100MB</li>
          <li>所有格式支持</li>
          <li>视频提取音频</li>
          <li>纯本地处理</li>
        </ul>
        <a href="#converter" class="btn btn--secondary">开始使用</a>
      </div>
      <div class="pricing-card pricing-card--pro">
        <span class="pricing-card__tag">🔥 最受欢迎</span>
        <h3 class="pricing-card__title">⚡ Pro 版</h3>
        <div class="pricing-card__price">¥9.99<span class="pricing-card__price-unit">/月</span></div>
        <p class="pricing-card__sub">即将上线，适合专业用户</p>
        <ul class="pricing-card__features">
          <li>无限批量转换</li>
          <li>无损质量输出</li>
          <li>单个文件上限 1GB</li>
          <li>所有格式支持</li>
          <li>视频提取音频</li>
          <li>打包下载全部结果</li>
          <li>优先技术支持</li>
        </ul>
        <button class="btn btn--primary" id="btnProCTA">抢先预约</button>
      </div>
    </div>
  </section>

  <!-- FAQ -->
  <section class="section" id="faq" style="background:var(--bg-secondary);">
    <div class="section-header">
      <span class="badge">🙋 常见问题</span>
      <h2 class="section-title">有问题？这里有答案</h2>
    </div>
    <div class="faq-list" id="faqList">
      <div class="faq-item">
        <div class="faq-item__question">
          <span>转换时文件会上传到服务器吗？</span>
          <span class="faq-item__arrow">▾</span>
        </div>
        <div class="faq-item__answer">绝对不会。所有转换在你本地的浏览器中完成，使用的 FFmpeg WebAssembly 技术。文件数据不会离开你的设备。你也可以断开网络连接后使用，来验证这一点。</div>
      </div>
      <div class="faq-item">
        <div class="faq-item__question">
          <span>支持哪些音频格式？</span>
          <span class="faq-item__arrow">▾</span>
        </div>
        <div class="faq-item__answer">支持 MP3、WAV、FLAC、AAC、OGG、M4A、WMA、AIFF 等常见音频格式之间的互转。同时也支持从 MP4、MKV、AVI、MOV、WebM 等视频文件中提取音频。</div>
      </div>
      <div class="faq-item">
        <div class="faq-item__question">
          <span>转换一个文件需要多长时间？</span>
          <span class="faq-item__arrow">▾</span>
        </div>
        <div class="faq-item__answer">对于普通 MP3 文件（3-5MB），通常只需 2-5 秒即可完成转换。大文件（100MB以上）可能需要 30-60 秒。速度取决于你设备的 CPU 性能和文件大小。</div>
      </div>
      <div class="faq-item">
        <div class="faq-item__question">
          <span>为什么需要本地 HTTP 服务器才能使用？</span>
          <span class="faq-item__arrow">▾</span>
        </div>
        <div class="faq-item__answer">FFmpeg.wasm 使用了浏览器的 SharedArrayBuffer 特性，这需要特定的 HTTP 响应头（COOP 和 COEP）。直接用 file:// 协议打开会受限。我们提供了简单的启动方式，也可以部署到任何静态托管服务。</div>
      </div>
      <div class="faq-item">
        <div class="faq-item__question">
          <span>免费版有什么限制？</span>
          <span class="faq-item__arrow">▾</span>
        </div>
        <div class="faq-item__answer">免费版每次只能转换 1 个文件，输出为标准质量。Pro 版支持无限批量转换、无损质量、1GB 大文件处理和打包下载功能。</div>
      </div>
    </div>
  </section>

  <!-- Footer -->
  <footer class="footer">
    <div class="footer__links">
      <a href="#converter">转换工具</a>
      <a href="#features">功能亮点</a>
      <a href="#pricing">价格方案</a>
      <a href="#faq">常见问题</a>
    </div>
    <p>© 2026 AudioConvert Pro — 纯本地音频转换，隐私至上</p>
  </footer>

  <script type="module" src="app.js"></script>
</body>
</html>
```

- [ ] **Step 2: 验证 HTML 结构——检查关键元素**

```bash
grep -c 'id=' E:/audio-convert-pro/index_new.html
grep -c 'class=' E:/audio-convert-pro/index_new.html
echo "Check: no <style> block:"
grep -c '<style>' E:/audio-convert-pro/index_new.html
echo "Check: no <script> logic (only module import):"
grep -c '<script>' E:/audio-convert-pro/index_new.html
```

---

### Task 7: app.js — Constants, Config, AppState

**Files:**
- Create: `E:\audio-convert-pro\app.js`

- [ ] **Step 1: 写入 app.js 基础模块**

```js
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

// Quality → FFmpeg codec args per output format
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
  RETRY_DELAYS: [2000, 4000, 8000], // exponential backoff
  MAX_LOG_ENTRIES: 50,
  TOAST_DURATION: 3500,
  LARGE_FILE_THRESHOLD: 50 * 1024 * 1024, // 50MB warning
};

// ---- AppState ----
class AppState {
  constructor() {
    this._listeners = [];
    this._state = this._initialState();
  }

  _initialState() {
    return {
      engine: {
        status: 'idle',        // idle | loading | retrying | ready | error
        retryCount: 0,
        error: null,
        logs: [],
      },
      files: [],               // Array<FileEntry>
      ui: {
        globalFormat: 'mp3',
        globalQuality: 'medium',
        toast: null,           // { type, message } | null
        expandedFaqIndex: -1,  // -1 = none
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

  /** Deep merge partial into state, then call render */
  update(partial) {
    this._merge(this._state, partial);
    render();
  }

  _merge(target, source) {
    for (const key of Object.keys(source)) {
      if (source[key] !== null && typeof source[key] === 'object' && !Array.isArray(source[key]) && typeof target[key] === 'object' && !Array.isArray(target[key])) {
        this._merge(target[key], source[key]);
      } else {
        target[key] = source[key];
      }
    }
  }

  /** Subscribe to state changes — returns unsubscribe function */
  onChange(fn) {
    this._listeners.push(fn);
    return () => {
      this._listeners = this._listeners.filter(f => f !== fn);
    };
  }

  _notify() {
    for (const fn of this._listeners) fn(this._state);
  }
}

// Singleton
const app = new AppState();
```

- [ ] **Step 2: 验证 app.js 基础模块语法**

```bash
node --check E:/audio-convert-pro/app.js 2>&1
# Expected: no output (syntax OK). If using ES modules features, may need to check manually:
echo "Syntax check done"
```

---

### Task 8: app.js — EngineManager

**Files:**
- Modify: `E:\audio-convert-pro\app.js` (append)

- [ ] **Step 1: 追加 EngineManager 模块**

```js
// ---- EngineManager ----
let ffmpeg = null;
let ffmpegLoading = false;

const EngineManager = {
  get ffmpeg() { return ffmpeg; },
  get isLoaded() { return app.state.engine.status === 'ready'; },

  _log(level, message) {
    const logs = app.state.engine.logs;
    logs.push({
      time: new Date().toLocaleTimeString(),
      level,
      message: String(message),
    });
    // Keep log size bounded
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

      // Dynamically import FFmpeg from CDN
      const mod = await import(CONFIG.FFMPEG_CDN);
      ffmpeg = new mod.FFmpeg();

      // Capture ffmpeg internal logs
      ffmpeg.on('log', ({ message }) => {
        const level = message.toLowerCase().includes('error') ? 'error'
          : message.toLowerCase().includes('warn') ? 'warn' : 'info';
        this._log(level, `[ffmpeg] ${message}`);

        // Detect OOM
        if (message.toLowerCase().includes('out of memory') || message.toLowerCase().includes('oom')) {
          app.update({
            ui: { toast: { type: 'error', message: '⚠️ 内存不足，请关闭其他标签页后重试' } }
          });
        }
      });

      // Load the WASM core from local file (same-origin, no CORS issue)
      await ffmpeg.load({ classWorkerURL: CONFIG.CORE_JS });

      ffmpegLoading = false;
      app.update({
        engine: { status: 'ready', retryCount: 0, error: null },
      });

      // Auto-hide indicator after 3s
      setTimeout(() => {
        if (app.state.engine.status === 'ready') {
          document.getElementById('engineIndicator')?.classList.remove('is-visible');
        }
      }, 3000);

    } catch (err) {
      ffmpegLoading = false;
      const retryCount = app.state.engine.retryCount + 1;
      this._log('error', `Engine load failed (attempt ${retryCount}/${CONFIG.MAX_RETRIES}): ${err.message}`);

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
```

---

### Task 9: app.js — FileValidator & Converter

**Files:**
- Modify: `E:\audio-convert-pro\app.js` (append)

- [ ] **Step 1: 追加 FileValidator 和 Converter**

```js
// ---- FileValidator ----
const FileValidator = {
  /**
   * @param {File} file
   * @returns {{ valid: boolean, error?: { code: string, message: string } }}
   */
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
        error: { code: 'file_too_large', message: `文件超过 ${formatSize(app.state.limits.maxFileSize)} 限制` },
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
  /**
   * Convert a single file entry. Mutates fileObj in place + calls onProgress.
   * @param {object} fileObj — entry from app.state.files
   */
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

      // Stage 1: Write input file to WASM memory
      fileObj.progress = 5;
      render();
      const data = new Uint8Array(await fileObj.file.arrayBuffer());
      await ffmpeg.writeFile(inName, data);

      fileObj.progress = 15;
      render();

      // Stage 2: Build args & execute
      const args = ['-i', inName, '-y'];
      // If input is video, drop video track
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

      // Stage 4: Create output blob
      const mime = MIME_MAP[outExt] || 'audio/mpeg';
      fileObj.outputBlob = new Blob([outData.buffer], { type: mime });
      fileObj.outputName = fileObj.file.name.replace(/\.[^.]+$/, '') + '.' + outExt;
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
      // Ensure cleanup even on failure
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

      EngineManager._log('error', `Conversion failed for ${fileObj.file.name}: ${err.message}`);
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
```

---

### Task 10: app.js — UIRenderer

**Files:**
- Modify: `E:\audio-convert-pro\app.js` (append)

- [ ] **Step 1: 追加 render() 及 DOM 更新函数**

```js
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

  // Show indicator
  el.classList.add('is-visible');

  // Reset classes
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

  // Auto-hide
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

  itemsEl.innerHTML = files.map(f => {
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
      actionsHTML = `
        <button class="file-item__download" onclick="window._downloadById('${f.id}')">⬇ 下载</button>`;
    }
    if (f.status === 'error' && f.error) {
      actionsHTML = `
        <button class="file-item__retry" onclick="window._retryById('${f.id}')">🔄 重试</button>`;
    }

    const isDisabled = f.status === 'converting' ? 'disabled' : '';
    const formatOpts = OUTPUT_FORMATS.map(fmt =>
      `<option value="${fmt}" ${f.outputFormat === fmt ? 'selected' : ''}>${FORMAT_LABELS[fmt]}</option>`
    ).join('');

    const itemClass = [
      'file-item',
      f.status === 'done' ? 'is-complete' : '',
      f.status === 'error' ? 'is-error' : '',
    ].filter(Boolean).join(' ');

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
  }).join('');
}

function renderLogPanel(visible, logs) {
  const panel = document.getElementById('logPanel');
  const body = document.getElementById('logPanelBody');
  if (!panel || !body) return;

  panel.classList.toggle('is-visible', visible);

  if (!visible) return;

  if (logs.length === 0) {
    body.innerHTML = '<div class="log-entry"><span class="log-entry__msg">暂无日志</span></div>';
    return;
  }

  body.innerHTML = logs.map(l => `
    <div class="log-entry">
      <span class="log-entry__time">${escapeHTML(l.time)}</span>
      <span class="log-entry__level log-entry__level--${l.level}">${l.level.toUpperCase()}</span>
      <span class="log-entry__msg">${escapeHTML(l.message)}</span>
    </div>
  `).join('');

  // Auto-scroll to bottom
  body.scrollTop = body.scrollHeight;
}

function updateButtons(s) {
  const btnConvert = document.getElementById('btnConvert');
  const btnDownloadAll = document.getElementById('btnDownloadAll');
  if (!btnConvert || !btnDownloadAll) return;

  const canConvert = s.files.length > 0
    && s.files.some(f => f.status !== 'done')
    && s.engine.status === 'ready'
    && !s.ui.converting;

  btnConvert.disabled = !canConvert;
  btnConvert.textContent = s.ui.converting ? '⏳ 转换中...' : '🚀 开始转换';

  const hasDone = s.files.some(f => f.status === 'done' && f.outputBlob);
  btnDownloadAll.disabled = !hasDone;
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
```

---

### Task 11: app.js — EventHandlers

**Files:**
- Modify: `E:\audio-convert-pro\app.js` (append)

- [ ] **Step 1: 追加所有事件处理逻辑**

```js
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

  // --- Drag & Drop (document-level prevention) ---
  document.addEventListener('dragover', e => e.preventDefault());
  document.addEventListener('drop', e => e.preventDefault());

  // --- DropZone events ---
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

  // --- File input ---
  fileInput.addEventListener('change', e => {
    if (e.target.files.length) {
      handleAddFiles(e.target.files);
    }
    fileInput.value = '';
  });

  // --- Global format/quality changes ---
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

  // Quality change doesn't need re-render unless format needs resetting
  globalQuality.addEventListener('change', () => {
    app.update({ ui: { globalQuality: globalQuality.value } });
    // Reset non-converting files so they use new quality
    app.state.files.forEach(f => {
      if (f.status !== 'converting' && f.status !== 'done') {
        f.status = 'idle';
        f.progress = 0;
      }
    });
    render();
  });

  // --- Convert button ---
  btnConvert.addEventListener('click', startConversion);

  // --- Download all button ---
  btnDownloadAll.addEventListener('click', async () => {
    const done = app.state.files.filter(f => f.status === 'done' && f.outputBlob);
    for (const f of done) {
      downloadBlob(f);
      await new Promise(r => setTimeout(r, 300));
    }
  });

  // --- Clear all ---
  btnClearAll.addEventListener('click', () => {
    app.state.files = [];
    render();
  });

  // --- Engine indicator (toggle log panel) ---
  engineIndicator.addEventListener('click', () => {
    const visible = !app.state.ui.showLogPanel;
    app.update({ ui: { showLogPanel: visible } });
  });

  // Close log panel on outside click
  document.addEventListener('click', e => {
    const logPanel = document.getElementById('logPanel');
    const engineIndicator = document.getElementById('engineIndicator');
    if (app.state.ui.showLogPanel
      && logPanel
      && !logPanel.contains(e.target)
      && !engineIndicator.contains(e.target)) {
      app.update({ ui: { showLogPanel: false } });
    }
  });

  // --- Copy logs ---
  btnCopyLogs.addEventListener('click', () => {
    const text = app.state.engine.logs
      .map(l => `[${l.time}] ${l.level.toUpperCase()}: ${l.message}`)
      .join('\n');
    navigator.clipboard.writeText(text).then(() => {
      showToast('success', '日志已复制');
    }).catch(() => {
      showToast('error', '复制失败');
    });
  });

  // --- Pro CTA ---
  btnProCTA.addEventListener('click', () => {
    showToast('warning', 'Pro 版即将上线，敬请期待！');
  });

  // --- FAQ toggle ---
  faqList.addEventListener('click', e => {
    const item = e.target.closest('.faq-item');
    if (!item) return;
    item.classList.toggle('is-open');
  });

  // --- Nav scroll effect ---
  window.addEventListener('scroll', () => {
    nav.classList.toggle('is-scrolled', window.scrollY > 50);
  });

  // --- Before unload: warn if converting ---
  window.addEventListener('beforeunload', e => {
    if (app.state.ui.converting) {
      e.preventDefault();
      e.returnValue = '转换进行中，确定离开吗？';
    }
  });
}

// ---- File handling ----
function handleAddFiles(newFiles) {
  // Trigger engine load
  EngineManager.load();

  const limit = app.state.limits.maxFiles;
  const available = limit - app.state.files.length;

  if (available <= 0) {
    showToast('warning', `免费版单次只能转换 ${limit} 个文件`);
    return;
  }

  const filesToAdd = Array.from(newFiles).slice(0, available);

  for (const file of filesToAdd) {
    // Validate
    const result = FileValidator.validate(file);
    if (!result.valid) {
      showToast('error', result.error.message);
      continue;
    }

    // Warn on large files
    if (file.size > CONFIG.LARGE_FILE_THRESHOLD) {
      showToast('warning', '文件较大，转换可能需要一些时间');
    }

    const ext = getExtension(file.name);
    const isAudio = AUDIO_EXTENSIONS.includes(ext);

    app.state.files.push({
      id: generateId(),
      file,
      inputExt: ext,
      outputFormat: isAudio ? ext : 'mp3', // video → mp3 default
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

  const pending = app.state.files.filter(f => f.status !== 'done' && f.status !== 'converting');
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
```

---

### Task 12: app.js — Boot (初始化入口) + Marquee 初始化

**Files:**
- Modify: `E:\audio-convert-pro\app.js` (append)

- [ ] **Step 1: 追加 Boot 模块**

```js
// ---- Boot ----
function checkCompatibility() {
  const issues = [];

  // SharedArrayBuffer requires crossOriginIsolated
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
      banner.textContent = '⚠️ 浏览器兼容性问题：' + issues.join('；') + '。请使用 Chrome 90+ / Edge 90+ / Firefox 90+ 并确保通过 HTTP 服务器打开。';
    }
    return false;
  }

  return true;
}

function initMarquee() {
  const inner = document.getElementById('marqueeInner');
  if (!inner) return;

  // Build two copies for seamless scroll
  const tags = DISPLAY_FORMATS.map((label, i) => {
    const highlighted = i % 2 === 0 ? ' is-highlighted' : '';
    return `<span class="format-tag${highlighted}">${label}</span>`;
  }).join('');

  inner.innerHTML = tags + tags; // duplicate for seamless loop
}

function boot() {
  if (!checkCompatibility()) {
    // Still render the page, but conversion won't work
    initMarquee();
    return;
  }

  initMarquee();
  setupEventHandlers();

  // Auto-start engine loading after a short delay
  setTimeout(() => EngineManager.load(), 300);

  // Listen for online/offline
  window.addEventListener('online', () => {
    showToast('info', '网络已恢复（本地转换无需网络）');
  });
  window.addEventListener('offline', () => {
    showToast('info', '网络已断开（本地转换仍可正常使用）');
  });
}

// Start the app
boot();
```

- [ ] **Step 2: 验证 app.js 语法**

```bash
node --check E:/audio-convert-pro/app.js 2>&1
```

If `node --check` fails due to browser globals, validate via:
```bash
grep -n "^\s*}" E:/audio-convert-pro/app.js | head -5
echo "Manual review: check balanced braces/parens"
```

---

### Task 13: 集成验证与文件替换

**Files:**
- Modify: `E:\audio-convert-pro\index.html` (replace with index_new.html)
- Modify: `E:\audio-convert-pro\README.md` (update)

- [ ] **Step 1: 启动服务器并验证**

```bash
cd E:/audio-convert-pro
python server.py &
sleep 2
echo "Server running — open http://localhost:8080 in browser"
```

Manual verification checklist:
1. ✅ Page loads without JS errors (check browser console)
2. ✅ Navigation scroll effect works
3. ✅ Hero wave + marquee animations play
4. ✅ FAQ items expand/collapse
5. ✅ Engine indicator shows "loading" → "ready" after ~3s
6. ✅ Click engine indicator → log panel opens
7. ✅ Dropzone: drag test-audio.wav → file appears in list
8. ✅ Format/quality selectors work
9. ✅ Click "开始转换" → progress bar → file auto-downloads
10. ✅ Toast notifications appear and dismiss

- [ ] **Step 2: 替换原文件**

```bash
cd E:/audio-convert-pro
# Backup original
cp index.html index_old.html
# Replace with new
mv index_new.html index.html
```

- [ ] **Step 3: 重新验证替换后的页面**

```bash
# Kill and restart server
pkill -f "python server.py" 2>/dev/null || true
sleep 1
cd E:/audio-convert-pro && python server.py &
sleep 2
echo "Open http://localhost:8080 and re-run verification checklist"
```

- [ ] **Step 4: 更新 README.md**

在 README.md 开头的标题下方新增一行说明：

```
> **v2.0 重写** — 2026-06-12：三文件架构（HTML/CSS/JS 分离），集中状态管理，全防御错误处理，更流畅的 UX
```

---

### Task 14: 最终打磨与清理

**Files:**
- Remove: `E:\audio-convert-pro\index_old.html` (backup, no longer needed)
- Keep: `E:\audio-convert-pro\index.html`, `style.css`, `app.js`

- [ ] **Step 1: 清理备份文件**

```bash
rm E:/audio-convert-pro/index_old.html
echo "Old backup removed"
```

- [ ] **Step 2: 最终文件清单确认**

```bash
ls -la E:/audio-convert-pro/index.html E:/audio-convert-pro/style.css E:/audio-convert-pro/app.js
echo "---"
wc -l E:/audio-convert-pro/index.html E:/audio-convert-pro/style.css E:/audio-convert-pro/app.js
```

- [ ] **Step 3: 验证所有 JS console 无错误**

```bash
echo "Open http://localhost:8080 in browser, check DevTools Console for:"
echo "- No red errors"
echo "- [EngineManager] log entries"
echo "- FFmpeg loaded successfully"
echo "- File conversion completes"
```
