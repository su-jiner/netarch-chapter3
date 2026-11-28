# NetArch 部署手册

## 1. 当前线上：GitHub Pages

- 站点：**https://su-jiner.github.io/netarch-chapter3/**
- 源码：`main` 分支 · **https://github.com/su-jiner/netarch-chapter3**
- 静态页：`gh-pages` 分支根目录（含 `.nojekyll`）

更新线上：

```bash
npm run build
# 将 dist/ 的内容复制到 gh-pages 分支根目录，保留 .nojekyll
# 提交并 push gh-pages；GitHub Pages 会自动重新发布
```

`vite.config.ts` 使用 `base: './'`，因此在 `/netarch-chapter3/` 子路径下资源仍可正确加载。

## 2. 自有服务器 / nginx

把 `dist/` 的**内容**（不是 dist 文件夹本身）上传到服务器站点根目录，例如
`/var/www/netarch/`，然后参考 [`nginx.conf`](nginx.conf)：

```bash
rsync -avz --delete dist/ USER@SERVER:/var/www/netarch/
sudo cp deploy/nginx.conf /etc/nginx/conf.d/netarch.conf
sudo nginx -t && sudo systemctl reload nginx
```

配置里已包含：

- SPA fallback：`try_files $uri $uri/ /index.html`
- hashed assets 一年缓存，`index.html` no-cache
- CSP、`X-Content-Type-Options`、`Referrer-Policy`
- gzip / 静态字体缓存

## 3. 自定义域名与 HTTPS

若使用 `netarch.xyaax.com`：

1. 在 DNS 服务商添加 `A netarch <服务器公网 IP>`（IPv6 可再加 `AAAA`）。
2. `sudo certbot --nginx -d netarch.xyaax.com`。
3. `curl -I https://netarch.xyaax.com` 验证 200 与证书。

若绑定 GitHub Pages：先在仓库 **Settings → Pages → Custom domain** 填域名，再添加
`CNAME netarch su-jiner.github.io`，等待 DNS 与 HTTPS 签发。

> 目前仓库没有配置 `netarch.xyaax.com` 的 DNS 记录；上面的域名只是示例，使用前需先在
> DNS 面板添加记录。

## 4. 桌面端的公网地址

桌面壳按以下顺序解析公网地址：

1. `NETARCH_PUBLIC_URL` 环境变量（兼容旧名 `BIOAGE_PUBLIC_URL`）
2. 便携版 exe 同目录的 `public-url.txt`
3. 安装包 `resources/public-url.txt`
4. 开发时的 `electron/public-url.txt`

当前 `electron/public-url.txt` 已写入 GitHub Pages 地址。更换域名后修改该文件并重新
`npm run dist:win`，分享面板的“公网网站”二维码就会指向新地址。

## 5. GitX 源仓库

`https://gitx.cn.xyaax.com/Sujiner/bio-age-dashboard` 仍保留源码和 `.gitlab-ci.yml`。
如果 GitX 的 HTTPS 写操作被站点防火墙拦截，可继续把 GitHub 作为主发布路径；两边源码
内容保持一致即可。
