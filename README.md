# pi-tracker-lean

Defer usage history reads while budgets and the footer are off.

无预算且页脚关闭时，延迟全量读取历史；写入照常。首次执行 /analytics 或 /budget 时重建统计。

基于 [pi-tracker 0.3.0](https://github.com/alpertarhan/pi-tracker)，固定依赖版本。npm 已将此上游版本标为停止维护。此适配层不接管上游维护。

## 安装与更新

验证环境：Windows、Pi 1.10.0、Node.js 26。先停用同功能的原版入口或本地 Lean 入口，避免重复注册。使用 Git 安装，依赖由 Pi 在仓库目录内安装。

```sh
pi install git:github.com/QUNIXNG/pi-tracker-lean
# 以后更新这个仓库
pi update --extension git:github.com/QUNIXNG/pi-tracker-lean
```

重新打开会话。要回退，运行 `pi remove git:github.com/QUNIXNG/pi-tracker-lean` 并重新启用原入口。

## 本地核验

在克隆目录设置 `PI_HOST` 为已安装的 `@earendil-works/pi-coding-agent` 包根目录，执行：

```sh
npm ci --ignore-scripts --legacy-peer-deps
npm run check
```
