# AudioConvert Pro

> **v2.0 重写** (2026-06-12) — 三文件架构（HTML/CSS/JS 分离），集中状态管理，全防御错误处理，更流畅的 UX
>
> 毫秒级音频转换 · 零上传 · 纯本地

基于 FFmpeg.wasm 的纯浏览器端音频格式转换工具。无需上传文件到任何服务器，所有转换在你的本地浏览器中完成。

## 支持的格式

| 类别 | 格式 |
|------|------|
| 音频输入/输出 | MP3, WAV, FLAC, AAC, OGG, M4A, WMA, AIFF |
| 视频提取音频 | MP4, MKV, AVI, MOV, WebM → 音频格式 |

## 本地运行

由于 FFmpeg.wasm 需要 SharedArrayBuffer（需要特定的 HTTP 响应头），**不能直接用 `file://` 协议打开**。

### 方法 1：使用自带服务器脚本（推荐）

```bash
# Windows（在项目目录下执行）
python server.py

# 然后打开浏览器访问:
# http://localhost:3000
```

> `server.py` 已自动配置 COOP/COEP 响应头，FFmpeg.wasm 开箱即用。

### 方法 2：Node.js 服务器

```bash
npx serve .
```

### 方法 3：VS Code Live Server

安装 Live Server 插件，右键 `index.html` → "Open with Live Server"

## 部署上线

本项目是纯静态文件，可直接部署到任何静态托管服务：

- **Vercel**: 拖拽文件夹即可部署
- **Netlify**: 拖拽文件夹即可部署
- **GitHub Pages**: 推送到 `gh-pages` 分支
- **Cloudflare Pages**: 连接 Git 仓库自动部署

> ⚠️ 部署时需要确保服务器返回以下 HTTP 响应头：
> ```
> Cross-Origin-Opener-Policy: same-origin
> Cross-Origin-Embedder-Policy: require-corp
> ```
> 主流平台（Vercel/Netlify/Cloudflare）默认支持，无需额外配置。

## 功能说明

- **免费版**：单次 1 个文件，标准质量
- **Pro 版**：无限批量，无损质量，1GB 大文件（即将上线）
- 首次加载会下载 FFmpeg.wasm 引擎（~31MB），后续使用浏览器缓存
- 文件不会上传到任何服务器，断网也能使用

## 技术栈

- FFmpeg.wasm 0.12（音频处理引擎）
- 纯 HTML/CSS/JS（零框架依赖）
- WebAssembly + SharedArrayBuffer
