#!/usr/bin/env bash
# 列出当前项目下的规范需求目录（Spec Driven Development）
# 用法: .specify/scripts/bash/list-specs.sh

current_dir=$(pwd)
specs_dir="${SPECS_DIR:-$current_dir/specs}"

if [ ! -d "$specs_dir" ]; then
  echo "规范需求根目录不存在: $specs_dir"
  echo "可通过环境变量 SPECS_DIR 指定，或先运行 create-spec.sh 创建首个需求目录。"
  exit 0
fi

echo "规范需求目录: $specs_dir"
echo "---"
for dir in "$specs_dir"/*; do
  [ -d "$dir" ] || continue
  echo "  $(basename "$dir")"
done
