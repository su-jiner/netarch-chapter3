# Bio-Age 部署手册

这份项目同时支持三条发布路径：

1. **GitX / GitLab Pages** — 推送到 `main` 后自动构建，零服务器运维。
2. **自有服务器 + 域名** — 把 `dist/` 上传到 VPS，用 nginx + HTTPS 提供访问。
3. **桌面 EXE 的“公网地址”** — 把最终域名写进桌面壳，分享面板会同时显示本地、局域网和公网三条链接。

---

## 1. GitX 仓库与 GitLab Pages（已配置）

仓库：`https://gitx.cn.xyaax.com/Sujiner/bio-age-dashboard`

`.gitlab-ci.yml` 会在 `main` 分支执行：

```text
npm ci → npm run build → 把 dist 复制为 public → GitLab Pages 发布
```

`vite.config.ts` 已设置 `base: './'`，所以站点放在 Pages 的子路径下也能正确加载资源。

Pages 地址由 GitX 分配，格式为：

```text
https://bio-age-dashboard-<随机短码>.static.xyaax.com
```

查看方式：仓库 **CI/CD → Pipelines → pages 作业**，或 **Settings → Pages**。当前实际地址见项目 README 的“Live site”。

### 自定义域名（例如 `bio-age.xyaax.com`）

1. 在 GitX 仓库 **Settings → Pages → New domain** 添加 `bio-age.xyaax.com`。
2. 在 DNS 服务商添加记录（以 GitX 页面显示的验证值为准）：
   - `CNAME  bio-age  <Pages 主机名>`
   - 若 GitX 要求验证，再加一条 `TXT  _gitlab-pages-verification-code.bio-age  <验证码>`
3. 回到 GitX 打开 HTTPS / Let's Encrypt。
4. 用 `curl -I https://bio-age.xyaax.com` 验证 200 和证书。

> 目前 `bio-age.xyaax.com` 在公网 DNS 中**没有记录**；必须先在 DNS 面板添加记录，Pages 才能绑定。域名可以换成任何你已有的子域。

---

## 2. 自有服务器（nginx）

适合已有 VPS / 宝塔 / 1Panel 的场景。

### 2.1 本机构建并上传

```bash
npm ci
npm run build

# 将 dist 的内容上传到服务器（示例路径）
rsync -avz --delete dist/ USER@SERVER:/var/www/bio-age/
```

`/var/www/bio-age/index.html` 必须在站点根目录，不能把 `dist` 文件夹本身传上去。

### 2.2 nginx

```bash
sudo cp deploy/nginx.conf /etc/nginx/conf.d/bio-age.conf
sudo nginx -t
sudo systemctl reload nginx
```

`deploy/nginx.conf` 已包含：

- `try_files` 单页回退
- 带 hash 的 `/assets/` 长缓存、HTML 不缓存
- CSP、`nosniff`、`frame-ancestors 'none'` 等响应头

### 2.3 DNS 与 HTTPS

- DNS：`A  bio-age  <服务器公网 IP>`（IPv6 可再加 `AAAA`）。
- 证书：

```bash
sudo certbot --nginx -d bio-age.xyaax.com
```

certbot 会自动补上 443 端口与证书配置。若用宝塔/1Panel，在其面板里申请 Let's Encrypt 并强制 HTTPS 即可。

---

## 3. 桌面 EXE 的公网地址

桌面壳按以下优先级读取公网地址：

1. 环境变量 `BIOAGE_PUBLIC_URL`
2. 便携版 exe 同目录的 `public-url.txt`
3. 安装目录 `resources/public-url.txt`（构建时由 `electron/public-url.txt` 复制）
4. 开发模式下的 `electron/public-url.txt`

在 `electron/public-url.txt` 写入一行地址（不要引号）：

```text
https://bio-age.xyaax.com
```

然后重新执行：

```bash
npm run dist:win
```

分享面板的“Public website”会扫码/复制这个地址。若域名后改，改这个文件再打包；已安装版本也可直接替换 `resources/public-url.txt` 后重启。

---

## 4. 验收清单

```bash
curl -I https://bio-age-dashboard-<短码>.static.xyaax.com
curl -I https://bio-age.xyaax.com
```

- 首页 200，`Content-Type: text/html`
- 页面内字体、CSS、JS 均从同一域名加载（无 Google Fonts 外部请求）
- 手机扫码打开的是同一份站点
- 桌面 EXE 的分享面板显示 Local / LAN / Public 三条链接
- Windows 7 机器需 SP1 + KB4474419 + KB4490628；XP / Vista 不支持
