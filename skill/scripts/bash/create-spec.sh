#!/usr/bin/env bash
# 创建规范需求目录（Spec Driven Development）
# 用法:
#   普通: bash create-spec.sh --short-name "name"
#   供 speckit.specify 调用: bash create-spec.sh --json --short-name "name"
# 注意：必须在 LCAP 扩展工程目录内执行（即 cwd 为工程根目录），specs 将创建在 cwd/specs/ 下
# 目录名称: kebab-case，2-4 个英文词，例如 my-feature、user-auth-api

set -e

# 解析参数
JSON_MODE=false
SHORT_NAME=""
SPECS_DIR_ARG=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    --json)
      JSON_MODE=true
      shift
      ;;
    --short-name)
      SHORT_NAME="$2"
      shift 2
      ;;
    --specs-dir)
      SPECS_DIR_ARG="$2"
      shift 2
      ;;
    -ShortName)
      # PowerShell 风格
      SHORT_NAME="$2"
      shift 2
      ;;
    *)
      if [ "$JSON_MODE" = false ] && [ -z "$SHORT_NAME" ] && [[ "$1" != --* ]]; then
        SHORT_NAME="$1"
      fi
      shift
      ;;
  esac
done

current_dir=$(pwd)

# 确认当前工作目录为 LCAP 扩展工程（与 create-component-files.sh 一致）
if [ ! -f package.json ]; then
  echo "错误：当前目录下没有 package.json，请先 cd 到 LCAP 扩展工程目录再执行本脚本。" >&2
  echo "当前目录: $current_dir" >&2
  exit 1
fi

if ! node -e "
  const fs = require('fs');
  const p = JSON.parse(fs.readFileSync('package.json', 'utf8'));
  const deps = { ...p.dependencies, ...p.devDependencies };
  process.exit(deps['@lcap/builder'] ? 0 : 1);
" 2>/dev/null; then
  echo "错误：package.json 中未找到 @lcap/builder 依赖，请确认当前目录为 LCAP 扩展组件工程。" >&2
  echo "当前目录: $current_dir" >&2
  exit 1
fi

# specs 目录优先级：--specs-dir 参数 > SPECS_DIR 环境变量 > cwd/specs
specs_dir="${SPECS_DIR_ARG:-${SPECS_DIR:-$current_dir/specs}}"

if [ -z "$SHORT_NAME" ]; then
  if [ "$JSON_MODE" = true ]; then
    echo '{"error":"缺少 --short-name 参数"}' >&2
    exit 1
  fi
  echo "错误：请输入规范需求目录名称（kebab-case，2-4 个英文词）"
  echo "用法: $0 [--json] --short-name \"名称\""
  echo "注意：必须在 LCAP 扩展工程目录内执行"
  exit 1
fi

name="$SHORT_NAME"

# 计算下一个序号
highest=0
if [ -d "$specs_dir" ]; then
  for dir in "$specs_dir"/*; do
    [ -d "$dir" ] || continue
    dirname=$(basename "$dir")
    number=$(echo "$dirname" | grep -o '^[0-9]\+' || echo "0")
    number=$((10#$number))
    if [ "$number" -gt "$highest" ]; then highest=$number; fi
  done
fi

next=$((highest + 1))
feature_number=$(printf "%02d" "$next")
current_spec_dir="$specs_dir/$feature_number-$name"

# 创建目录与空 spec.md
mkdir -p "$current_spec_dir"
touch "$current_spec_dir/spec.md"

# 转为绝对路径
current_spec_dir_abs=$(cd "$current_spec_dir" && pwd)
spec_file_abs="$current_spec_dir_abs/spec.md"
feature_dir_abs="$current_spec_dir_abs"

if [ "$JSON_MODE" = true ]; then
  echo "{\"SPEC_FILE\":\"$spec_file_abs\",\"FEATURE_DIR\":\"$feature_dir_abs\"}"
else
  echo "规范需求目录已创建：$current_spec_dir_abs"
  echo "  - spec.md"
fi
