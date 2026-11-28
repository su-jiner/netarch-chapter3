# NetArch — 第 3 章 网络体系结构 · OSI 七层与 TCP/IP

把教材第 3 章「网络体系结构」做成一页可交互、可双语切换、可分享预览的网络原理学习页：
从分层设计与协议三要素，到 OSI 七层、TCP/IP 四层、数据封装/解封装与两种模型的比较，
每一节都配一套能直接操作或自动播放的 SVG 原理动画。

页面同时提供 **网站、局域网预览、Windows 桌面端** 三种形态。桌面端基于 Electron 22
（Chromium 108，Electron 最后一条支持 Windows 7 的版本线），覆盖 Windows 7 SP1 / 8 / 8.1 /
10 / 11 的 64 位与 32 位系统。

## 内容与交互

| 区块 | 对应教材 | 交互 |
| --- | --- | --- |
| Hero · 数据包旅程 | 章首导读、3.1 | 数据包逐层下移，点击任一图层暂停并查看职责 / PDU / 新增首部 |
| 章节导览 | 3.1.1 分层设计、3.1.2 网络协议 | 对等通信、服务与被服务、协议三要素卡片；学习 / 素质目标 |
| OSI 七层 | 3.2.1–3.2.7 | 七个 tab，每层一套独立 SVG 原理动画、协议、设备、地址、类比、考点 |
| 数据封装实验室 | 3.2.8 | 五阶段步进：应用数据 → TCP 首部 → IP 首部 → 帧头帧尾 → 比特；支持播放 / 暂停 / 重置 |
| TCP/IP 四层 | 3.3.1–3.3.4 | 四层协议栈 + OSI 七层映射；网络接口层、网际层、传输层、应用层逐层说明 |
| 模型比较 | 3.4 | OSI 与 TCP/IP 的七行对照，移动端自动转为卡片 |
| 知识自测 | 全章 | 五道双语单选题，即时判定、解析、回看对应小节、得分与重置 |

## 双语与系统语言

- 默认 `system`：读取 `navigator.languages`，任一语言以 `zh` 开头即中文，否则英文。
- 导航栏可手动切到 **自动 / 中 / EN**，选择保存在 `localStorage` 的
  `netarch.language-mode`，刷新后保持。
- 监听浏览器 `languagechange`；系统语言变化且仍处于自动模式时即时切换。
- 同步更新 `<html lang>`、页面标题、meta description、分享弹窗、二维码说明与页脚。

## 技术栈

- Vite 5 + React 18 + TypeScript
- Tailwind CSS 3.4，暖黑 `ink #090711` + 铜金 `sand #ae886f` + 薄荷 `signal #93c9c2`
- Framer Motion 11 负责入场与原理动画；图标用 Lucide React
- qrcode.react 4 在本地生成二维码，不请求第三方 QR 服务
- Inter + Space Grotesk 通过 `@fontsource` 本地自托管，离线也能保持排版
- Electron 22.3.27 + electron-builder 24.13.3

## 本地运行

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # 类型检查 + 生产构建 → dist/
npm run preview      # http://127.0.0.1:4173
npm run preview:lan  # 暴露到局域网，手机可直接访问
```

`vite.config.ts` 使用 `base: './'`，所以 `dist/` 既能放在域名根目录、静态主机子路径，
也能直接在静态文件服务器或桌面壳里打开。

## 网站可访问预览

线上地址：**https://su-jiner.github.io/netarch-chapter3/**

页面右上角的 **分享** 按钮打开一个可键盘操作的弹窗：

- 左侧二维码由当前选中的地址本地生成；
- 右侧列出可用地址：**公网网站 / 局域网 / 本机**（浏览器里只有当前公网地址，
  桌面端会从主进程读取三种地址）；
- **复制链接**、**打开链接**，并带 `navigator.clipboard` 失败时的 `execCommand` 回退；
- 显示本章四个内容模块，方便接收者知道会看到什么；
- 焦点陷阱、`Esc` 关闭、`aria-modal`、扫码标题与状态提示均已本地化。

桌面端还会在启动时内置一个只读静态服务器（默认 `0.0.0.0:4173`；端口占用时自动换端口），
所以同一个 exe 既是离线应用，也能把同一份页面分享给同一 Wi-Fi 下的手机或另一台电脑。

### 桌面端预览菜单

- **预览 → 在浏览器中打开网页预览**（`Ctrl+Shift+P`）
- **预览 → 打开公网网站**
- **预览 → 复制本机 / 局域网 / 公网链接**
- **预览 → 显示预览地址…**（含防火墙提示）

公网地址解析顺序：

1. 环境变量 `NETARCH_PUBLIC_URL`（兼容旧名 `BIOAGE_PUBLIC_URL`）
2. 便携版 exe 同目录的 `public-url.txt`
3. 安装包 `resources/public-url.txt`
4. 开发时的 `electron/public-url.txt`

## 在线预览与部署

当前可访问地址：

**https://su-jiner.github.io/netarch-chapter3/**

站点以静态构建发布在 GitHub Pages 的 `gh-pages` 分支；源码在同一个仓库的 `main` 分支：
**https://github.com/su-jiner/netarch-chapter3**。`dist/` 里的内容就是部署内容，
Vite 的 `base: './'` 让它在 `/netarch-chapter3/` 子路径下也能正确加载资源。

更新线上站点：

```bash
npm run build
# 将 dist/ 的内容复制到 gh-pages 分支根目录（保留 .nojekyll），提交并推送
```

GitX 源仓库仍保留完整源码；GitLab Pages 的 CI 配置也在仓库里。当前 GitX 的 HTTPS 写操作
会被站点防火墙拦截，因此在线预览先走 GitHub Pages，不影响源码与桌面端。

自定义域名 / VPS 部署见 [`deploy/README.md`](deploy/README.md) 与
[`deploy/nginx.conf`](deploy/nginx.conf)。

## 桌面端

```bash
npm run desktop      # 构建后用 Electron 打开
```

安全设置：

- `contextIsolation: true`、`nodeIntegration: false`、`sandbox: true`
- 渲染进程只能看到冻结的 `window.netArchDesktop`（同时保留 `bioAgeDesktop` 兼容别名）
- 本地服务器只服务 `dist/`，附带 CSP、`nosniff`、`no-referrer`、`frame-ancestors 'none'`
- 外部导航限制在本机 / 局域网 / 公网预览地址白名单内
- 摄像头、麦克风、剪贴板读取等权限请求一律拒绝
- 老显卡黑屏时，启动加 `--disable-gpu` 或设 `NETARCH_DISABLE_GPU=1` 走软件合成

日志：`%APPDATA%\NetArch\netarch.log`。

## 打包 Windows EXE

```bash
npm run dist:win        # x64 + ia32，NSIS 安装包 + 便携包
npm run dist:win:x64    # 仅 64 位
npm run dist:win:ia32   # 仅 32 位
```

产物在 `release/`：

| 文件 | 架构 | 适用 |
| --- | --- | --- |
| `NetArch-Setup-1.0.0.exe` | x64 + ia32 | 一个安装包覆盖两种架构 |
| `NetArch-Setup-1.0.0-x64.exe` | x64 | 64 位 Win7 SP1 / 8 / 8.1 / 10 / 11 |
| `NetArch-Setup-1.0.0-ia32.exe` | 32 位 | 32 位 Win7 SP1 / 8 / 8.1 / 10 |
| `NetArch-Portable-1.0.0.exe` | x64 + ia32 | 免安装，双架构 |
| `NetArch-Portable-1.0.0-x64.exe` | x64 | 免安装，64 位 |
| `NetArch-Portable-1.0.0-ia32.exe` | 32 位 | 免安装，32 位，适合老 Win7 机器 |

安装包是 per-user、无需管理员权限，默认安装到
`%LOCALAPPDATA%\Programs\NetArch`；便携版启动时解压到临时目录。exe 未签名，SmartScreen
可能提示“未知发布者”，这是没有代码签名证书的正常现象。

### Windows 兼容边界

| 系统 | 状态 | 说明 |
| --- | --- | --- |
| Windows 11 / 10 64 位 | ✅ 已在本机启动验证 | 用 x64 |
| Windows 10 32 位 | ✅ 运行时支持 | 用 ia32 |
| Windows 8.1 / 8 | ✅ 运行时支持 | Electron 22 是最后支持线 |
| Windows 7 SP1 64 位 | ✅ 运行时支持；本机未装实体 Win7，未做实机验证 | 用 x64；需 SP1 + SHA-2 补丁 |
| Windows 7 SP1 32 位 | ✅ 运行时支持；同上 | 用 ia32；需 SP1 + SHA-2 补丁 |
| Windows Vista / XP | ❌ | 没有可用的 Chromium / Electron 运行时 |
| Windows 7 无 SP1 | ❌ | Chromium 108 不支持 |

Windows 7 必须是 **SP1**，并建议安装 **KB4474419**（SHA-2 代码签名支持）与
**KB4490628**。长期未更新的 Win7 可能因根证书 / SHA-2 缺失而无法启动现代 Chromium。
这是运行时硬边界，不是打包参数能绕过的：Electron 22 已是最后一条支持 Win7 的版本线，
且它已停止安全更新；如果不需要 Win7，应升级到当前 Electron。

Win7 上若用**外部浏览器**打开网页预览，请用 Chrome 109 / Edge 109 / Firefox ESR 115；
IE11 无法渲染这套现代 CSS。

## 目录结构

```text
src/
  App.tsx                    页面骨架、skip link、分享弹窗状态
  i18n.tsx                   LocaleProvider、system/zh/en、全部双语文案
  data/chapter3.ts           OSI 七层、TCP/IP 四层、封装五阶段、对比表、五题
  components/
    Brand.tsx                七层横条 + 数据点 Logo
    Navbar.tsx               双语导航、语言切换、分享、移动端抽屉
    LanguageSwitcher.tsx     自动 / 中 / EN
    Hero.tsx                 Hero 与章节导语
    TransitConsole.tsx       数据包逐层下移的实时演示
    ChapterOverview.tsx      3.1 导览、分层、协议、目标
    LayerExplorer.tsx        七层 tab 与详情
    LayerAnimation.tsx       七套 SVG 原理动画
    EncapsulationLab.tsx     五阶段封装 / 解封装
    TcpIpSection.tsx         3.3 四层 + 3.4 对比
    KnowledgeCheck.tsx       五题自测
    ShareDialog.tsx          二维码、三地址、复制 / 打开
    Footer.tsx               页脚
electron/
  main.cjs                   窗口、内置静态服务器、预览菜单、安全策略
  preload.cjs                冻结的预览桥
  public-url.txt             公网地址
build/
  icon.svg / icon.png        NetArch 应用图标（七层横条 + 薄荷数据点）
scripts/
  netarch-qa.mjs             1280 / 375、双语、tab、封装、自测、axe
  netarch-a11y.mjs           axe 详细定位
  desktop-qa-cdp.mjs         打包后 Electron 的 CDP 验证
  make-icon.mjs              SVG → PNG 图标
.gitlab-ci.yml               Pages 构建与部署
```

## 设计 token

| Token | 值 | 用途 |
| --- | --- | --- |
| `ink` | `#090711` | 页面底色 |
| `night` | `#0d0a12` | 次级底色 |
| `surface` | `#20191f` | 面板 |
| `clay` | `#442b29` | 暖色阴影 |
| `copper` | `#764a3a` | 渐变与光晕 |
| `sand` | `#ae886f` | 强调、元数据 |
| `shell` | `#d8bb9f` | 高亮文字、边框 |
| `cream` | `#f4e9dc` | 主文字 |
| `signal` | `#93c9c2` | 网络 / 数据包强调色 |

字体：Inter（正文）+ Space Grotesk（标题 / 数字），全部本地自托管。圆角：8 px 小标签、
12 px 按钮、20 px 面板 / 弹窗。

## 验证记录

- `npm run build`：TypeScript 零错误，Vite 产物正常。
- 1280 / 375 两档：无横向溢出；中英文标题、`html lang`、导航、层 tab、封装步进、五题自测
  均通过；axe-core 两档均 **0 violations**（含分享弹窗打开状态）。
- 公网 https://su-jiner.github.io/netarch-chapter3/ 返回 200；1280 / 375 两档渲染正常，
  无控制台错误，分享弹窗识别到当前公网地址。
- 打包后的 x64 与 ia32 便携版均在本机启动成功，窗口标题正确，内置预览服务器返回 HTTP 200；
  桌面桥返回本机 / 局域网 / 公网三种地址，分享弹窗正常，公网地址已指向 GitHub Pages。
- Win7 实机未验证：本机没有 Windows 7 环境，兼容性结论基于 Electron 22 的官方支持范围与
  PE / 运行时检查；正式分发给老机器前，建议先在目标 Win7 SP1 机器上做一次冷启动测试。

## 说明

页面内容依据教材第 3 章目录与知识点重新组织、扩展和改写，不复制教材原文；动画为教学示意，
用于理解分层、封装和协议协作，不表示真实协议栈的完整实现细节。
