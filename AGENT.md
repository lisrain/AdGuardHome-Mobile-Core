# 维护者指南

本文件记录本仓库的维护流程与技术约定，面向维护者；面向用户的说明见
[README.md](README.md)。

## 上游同步

本分支基于上游 [AdGuardTeam/AdGuardHome][upstream] 的 `master` 分支，按正式版
逐版回移与本分支相关的修复。已删除的模块（DHCP、安全搜索、拦截服务、
TLS/DoH/DoT/DoQ、客户端页面等）不参与同步。

### 标签命名空间

上游标签与发布标签分开管理，避免同名标签互相覆盖：

- 上游标签保存在 `refs/upstream-tags/*`，通过 `upstream-tags/v1.0.2` 引用，
  不会出现在 `git tag` 列表里。
- 发布标签统一为 `vX.Y.Z-mobile.YYYYMMDD`，直接指向本仓库的提交。
- 不要用 `git fetch --tags` 拉取上游，也不要把上游标签写进 `refs/tags/*`。

新机器克隆后执行一次：

```powershell
git remote add upstream https://github.com/AdguardTeam/AdGuardHome.git
git config --replace-all remote.upstream.fetch '+refs/heads/*:refs/remotes/upstream/*'
git config --add remote.upstream.fetch '+refs/tags/*:refs/upstream-tags/*'
git config remote.upstream.tagOpt --no-tags
git fetch upstream
```

`tagOpt --no-tags` 用于阻止 Git 在拉取分支时自动跟随上游标签。

### 日常对比

```powershell
git fetch upstream

# 上游两个版本之间的改动
git log --oneline upstream-tags/v1.0.1..upstream-tags/v1.0.2

# 本分支相对某个上游版本的全部差异
git diff upstream-tags/v1.0.2..HEAD

# 上游尚未发布的最新内容
git diff upstream-tags/v1.0.2..upstream/master
```

### 回移原则

- 只合入与当前保留模块相关的修复；已删除模块的改动跳过。
- 后端优先挑安全与稳定性修复，前端优先挑与保留页面相关的修复。
- 回移后更新 `CHANGELOG.md`，并同步 README 中的基线说明。

### 验证

```powershell
# 后端（本分支仅支持 Linux）
$env:CGO_ENABLED='0'; $env:GOOS='linux'; $env:GOARCH='amd64'
go build ./...

# 前端
cd client_v2
npm run typecheck
npm run lint
npm run test
npm run translations:check
npm run build-prod
```

## 发版流程

1. 提交并推送 `master`。
2. 以 `vX.Y.Z-mobile.YYYYMMDD` 格式打标签并推送：

   ```powershell
   git tag -a v1.0.3-mobile.20261215 -m 'AdGuard Home Mobile Core v1.0.3-mobile.20261215'
   git push origin master
   git push origin v1.0.3-mobile.20261215
   ```

3. Release workflow 会构建 `linux/amd64` 与 `linux/arm64` 产物、创建
   GitHub Release（prerelease），并把 `version.json` 回写到 `master`。
4. 用中文补充发版说明：

   ```powershell
   gh release edit <tag> --notes-file <notes.md>
   ```

## 历史版本

发布标签统一为带日期格式，与 `v1.0.0-mobile.20261124` 保持一致：

| 上游版本 | 本分支发布标签 |
| --- | --- |
| v1.0.0 | v1.0.0-mobile.20261124 |
| v1.0.1 | v1.0.1-mobile.20261205 |
| v1.0.2 | v1.0.2-mobile.20261208 |
| v1.0.3 | v1.0.3-mobile.20261224 |

[upstream]: https://github.com/AdguardTeam/AdGuardHome
