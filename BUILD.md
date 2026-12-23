# 直播贴片生成器与官网

- app/：Electron 工具源码。
- docs/：官网下载页，读取本仓库最新 Release。
- assets/：Base64 保存的构建素材。

## 本地构建

先在仓库根目录运行 `node restore-assets.cjs`，然后 `cd app`、`npm install`、`npm start`。Windows 安装包运行 `npm run dist:win`。

## 官网部署

在 GitHub Settings → Pages 选择 main 分支的 /docs 目录。启用前先在本地恢复素材并提交 docs 图片，或通过构建任务执行 restore-assets.cjs 再发布 docs。

当前仅保存源码，Pages 尚未启用。安装包在 Releases。
