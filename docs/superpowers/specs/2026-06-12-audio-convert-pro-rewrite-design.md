# AudioConvert Pro 重写设计文档

**日期:** 2026-06-12
**状态:** 待审批
**范围:** 完整重写 AudioConvert Pro 前端代码

---

## 1. 目标

将现有单文件 HTML（958 行）重写为结构清晰、组件分离、错误处理健壮的静态前端应用。保持现有功能范围，大幅提升代码质量、UX 流畅度和可维护性。

**非目标：** 不添加后端、不实现真正的支付、不添加新格式支持。

---

## 2. 架构

### 2.1 文件结构

```
E:\audio-convert-pro\
├── index.html          # 纯 HTML 结构（无内联 CSS/JS）
├── style.css           # 全部样式
├── app.js              # 全部逻辑，文件内模块化分段
├── server.py           # 开发服务器（不变）
├── ffmpeg-core.js      # FFmpeg WASM core 加载器（不变）
├── ffmpeg-core.wasm    # FFmpeg WASM 二进制 31MB（不变）
├── firebase.json       # Firebase 部署配置（不变）
├── deploy.bat          # 一键部署（不变）
├── test-audio.wav      # 测试音频（不变）
└── README.md           # 使用说明（更新）
```

### 2.2 app.js 内部模块

```
app.js
├── Constants           # 格式列表、MIME map、质量参数、限制常量
├── Config              # 可配置项（CDN URL、重试次数等）
├── AppState            # 单一状态源 class
│   └── update(partial) → 深合并 → 触发 render()
├── EngineManager       # FFmpeg 加载/重试/状态/日志收集
│   └── load(), getStatus(), getLogs()
├── FileValidator       # 格式/大小校验，纯函数
│   └── validate(file) → { valid, error? }
├── Converter           # 单文件转换管道
│   └── convert(file, format, quality, onProgress) → { blob, name, duration }
├── UIRenderer          # render() 统一 DOM 同步
│   └── render(state) → 按需更新各区域
├── EventHandlers       # 事件绑定（拖拽/点击/切换/折叠）
├── ErrorPanel          # 右下角错误日志 mini 面板
└── Boot                # 应用入口，按序初始化
```

### 2.3 数据流

```
用户操作 → EventHandler → AppState.update(partial) → render() → DOM
引擎事件 → EngineManager → AppState.update(partial) → render()
转换进度 → Converter.onProgress → AppState.update(partial) → render()
```

---

## 3. UI / CSS 设计

### 3.1 设计系统

- **配色：** 深色底 (`#0a0a0f` / `#12121a`)、品牌紫 (`#6c5ce7` / `#a29bfe`)、青绿强调 (`#00cec9`)
- **间距尺度：** 4/8/12/16/20/24/32/48/64px
- **字体尺度：** 12/13/14/16/18/20/24/28/32/42/56px
- **圆角：** sm(8px) / md(12px) / lg(20px) / full(9999px)
- **阴影：** card / glow / elevated
- **动效曲线：** `cubic-bezier(0.4, 0, 0.2, 1)` 用于过渡，`cubic-bezier(0.34, 1.56, 0.64, 1)` 用于弹性动效

### 3.2 CSS 分层

```
style.css
├── 1. Design Tokens    — CSS 自定义属性
├── 2. Reset & Base     — 盒模型、滚动、基础排版
├── 3. Utilities        — .container, .badge, .text-gradient
├── 4. Components       — 每个 UI 组件独立块
│   ├── Navigation
│   ├── Hero (含 wave + marquee)
│   ├── TrustBar
│   ├── Converter (DropZone / FileList / ProgressBar / Actions)
│   ├── BentoGrid
│   ├── Steps
│   ├── Pricing
│   ├── FAQ
│   ├── Footer
│   ├── Toast
│   └── EngineIndicator
├── 5. States           — .is-dragover, .is-converting, .is-complete, .is-error
└── 6. Responsive       — @media (max-width: 768px / 1024px)
```

### 3.3 命名规范

简化 BEM 风格：
- Block: `.dropzone`, `.file-item`, `.engine-indicator`
- State: `.is-dragover`, `.is-converting`, `.is-complete`, `.is-error`, `.is-disabled`
- Modifier: `.toast--success`, `.toast--error`

### 3.4 页面区块（保持 8 个）

1. Navigation — 固定顶栏，滚动时加玻璃效果
2. Hero — 标题 + 渐变文字 + 音波动画 + 格式跑马灯
3. Trust Bar — 4 个信任卖点
4. Converter — 核心转换区（拖拽/文件列表/操作栏）
5. Bento Grid — 功能亮点网格
6. Steps — 三步使用说明
7. Pricing — 免费/Pro 双栏
8. FAQ — 可折叠问答

### 3.5 视觉打磨改进

- 渐变更柔和：多层径向渐变叠加
- 卡片发光：`box-shadow` 多层 + `border` 渐变
- 动画弹性：spring 曲线 + 错峰延迟
- 引擎状态指示器：右下角 pill 标签，可点击展开日志面板
- 转换完成微动效：成功图标弹跳

---

## 4. 状态管理

### 4.1 状态结构

```js
state = {
  engine: {
    status: 'idle',         // idle | loading | retrying | ready | error
    retryCount: 0,
    error: null,
    logs: []                 // [{ time, level, message }]
  },

  files: [{
    id: 'uuid',              // crypto.randomUUID()
    file: File,              // 原始 File 对象
    inputExt: 'mp3',
    outputFormat: 'wav',
    quality: 'medium',       // high | medium | low
    status: 'idle',          // idle | queued | converting | done | error
    progress: 0,             // 0-100
    error: null,             // { code, message }
    outputBlob: null,
    outputName: null,
    duration: null           // 转换耗时 ms
  }],

  ui: {
    globalFormat: 'mp3',
    globalQuality: 'medium',
    toast: null,             // { type, message } | null
    expandedFaq: null,       // index | null
    converting: false,
    showLogPanel: false
  },

  limits: {
    maxFiles: 1,             // 免费版
    maxFileSize: 100 * 1024 * 1024  // 100MB
  }
}
```

### 4.2 更新机制

- `AppState.update(partial)` — 浅合并到第一层，深合并嵌套对象
- 每次 update 后自动调用 `render()`
- `render()` 轻量 diff：只更新变化的部分，避免整页重绘

---

## 5. 错误处理

### 5.1 错误分类与策略

| 错误类型 | 检测 | UI 表现 | 恢复 |
|---------|------|--------|------|
| 引擎加载失败 | try/catch + retry count | 状态标签 "重试中 N/3" | 自动重试 3 次，每次间隔 2s/4s/8s (exponential backoff) |
| 格式不支持 | 前端 FileValidator | Toast "不支持 .xxx 格式" | 文件不添加 |
| 文件过大 | 前端 FileValidator | Toast "超过 100MB 限制" | 文件不添加 |
| 免费版超量 | files.length >= maxFiles | Toast "免费版单次 1 个文件" | 文件不添加 |
| 转换失败 | ffmpeg.exec catch | 文件行变红 + 错误描述 | 用户点击重试按钮 |
| 内存不足 (OOM) | ffmpeg.on('log') 监听 | Toast + 日志面板 | 提示释放内存 |
| SharedArrayBuffer 不可用 | 初始化检测 | 顶部红色 banner | 引导使用正确方式打开 |

### 5.2 错误日志面板

- 引擎状态指示器（右下角 pill）可点击展开
- Mini 面板显示最近 20 条 ffmpeg 日志
- 每条日志有时间戳、级别（info/warn/error）
- 可一键复制日志，方便技术支持
- 点击外部或关闭按钮收起

### 5.3 健壮性增强

- 所有 `ffmpeg.exec()` 调用包裹 try/catch，catch 中确保清理临时文件
- 页面卸载前取消进行中的转换并清理 WASM 内存
- 网络断线检测（navigator.onLine），提示用户但不禁用（断网也能用）
- 大文件警告（>50MB 提示可能较慢）

---

## 6. 转换管道

### 6.1 进度细分

```
0%    — 开始转换
15%   — 文件读取到 WASM 内存 (ffmpeg.writeFile)
50%   — FFmpeg 编码中 (ffmpeg.exec)
85%   — 输出文件读取 (ffmpeg.readFile)
100%  — 清理临时文件 (ffmpeg.deleteFile)，完成
```

### 6.2 转换流程

```
1. validate(file)
2. writeFile(inputName, fileData)     ← 15%
3. exec(args)                         ← 50% (ffmpeg.on('progress') 估算)
4. readFile(outputName)               ← 85%
5. build Blob + create download URL
6. deleteFile(inputName + outputName) ← 100%
7. update state → render()
```

### 6.3 自动下载行为

- 单文件转换完成后自动触发下载
- 批量时每完成一个自动下载一个（间隔 300ms 防浏览器拦截）
- 自动下载仅触发一次，之后用户可点击下载按钮重新下载

---

## 7. 浏览器兼容

### 7.1 必需特性检测

启动时按序检测：
1. `crossOriginIsolated` — SharedArrayBuffer 的前提
2. `WebAssembly` — WASM 支持
3. `crypto.randomUUID()` — 用于生成文件 ID

不满足任一条件 → 顶部红色 banner 提示，阻止进入转换（但保留页面浏览）。

### 7.2 目标浏览器

- Chrome 90+
- Edge 90+
- Firefox 90+
- Safari 15+

---

## 8. 文件清单变动

| 文件 | 变更 |
|------|------|
| `index.html` | **完全重写** — 仅 HTML 结构，无内联 CSS/JS |
| `style.css` | **新建** — 全部样式 |
| `app.js` | **新建** — 全部逻辑 |
| `server.py` | 保持不变 |
| `ffmpeg-core.js` | 保持不变 |
| `ffmpeg-core.wasm` | 保持不变 |
| `firebase.json` | 保持不变 |
| `deploy.bat` | 保持不变 |
| `test-audio.wav` | 保持不变 |
| `README.md` | 更新说明 |
