#!/usr/bin/env bash
# Nimbus Zola 站点完整构建：Zola 生成 HTML → Pagefind 建立静态搜索索引
set -e
cd "$(dirname "$0")"
./zola.exe build
npx -y pagefind --site public
echo "构建完成：public/ 已包含站点与搜索索引"
