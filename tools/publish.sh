#!/usr/bin/env bash
# 一键发布到 npm（registry 固定 npmjs.org，避免被本机 npmmirror 镜像拦截）
# 用法：bash tools/publish.sh
set -euo pipefail
cd "$(dirname "$0")/.."

REGISTRY="https://registry.npmjs.org/"
NAME="$(node -p "require('./package.json').name")"
VERSION="$(node -p "require('./package.json').version")"

echo "==> 1/5 去敏检查"
node tools/check-secrets.mjs

echo "==> 2/5 构建客户端 bundle"
node tools/build-client.mjs

echo "==> 3/5 打包预检"
npm pack --dry-run --registry "$REGISTRY" 2>&1 | grep -E "total files|package size|unpacked size|data/|src/client/"

echo "==> 4/5 登录态检查"
if ! npm whoami --registry "$REGISTRY" >/dev/null 2>&1; then
  cat <<'MSG'
✗ 未登录 npm。请二选一：
  1) 终端执行：npm login --registry=https://registry.npmjs.org/   （浏览器/OTP 授权）
  2) 在 https://www.npmjs.com/settings/~/tokens 建 Automation token，
     写进 ~/.npmrc 这一行：//registry.npmjs.org/:_authToken=<token>
然后重新运行 bash tools/publish.sh
MSG
  exit 1
fi
echo "    已登录：$(npm whoami --registry "$REGISTRY")"

echo "==> 5/5 发布 $NAME@$VERSION"
npm publish --registry "$REGISTRY" --access public

echo
echo "✓ 发布完成：https://www.npmjs.com/package/$NAME"
echo "  用户安装：插件管理 → 安装 → 输入 $NAME（或 npm i $NAME 后 link）"
