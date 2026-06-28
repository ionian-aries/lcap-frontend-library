#!/usr/bin/env bash
# 创建组件文件
# 用法: create-component-files.sh --library-dir <库根> --name <组件名> --title <中文名> [--type pc|h5|both]

set -e

LIBRARY_DIR=""
NAME=""
TITLE=""
TYPE="pc"

usage() {
  echo "用法: $0 --library-dir <库根绝对路径> --name <组件名> --title <中文名> [--type pc|h5|both]" >&2
  echo "组件名仅允许小写字母与下划线" >&2
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --library-dir)
      LIBRARY_DIR="$2"
      shift 2
      ;;
    --name)
      NAME="$2"
      shift 2
      ;;
    --title)
      TITLE="$2"
      shift 2
      ;;
    --type)
      TYPE="$2"
      shift 2
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "错误：未知参数 $1" >&2
      usage
      exit 1
      ;;
  esac
done

if [ -z "$LIBRARY_DIR" ] || [ -z "$NAME" ] || [ -z "$TITLE" ]; then
  echo "错误：缺少 --library-dir、--name 或 --title" >&2
  usage
  exit 1
fi

if ! [[ "$NAME" =~ ^[a-z_]+$ ]]; then
  echo "错误：组件名仅允许小写字母与下划线，当前值: $NAME" >&2
  exit 1
fi

case "$TYPE" in
  pc|h5|both) ;;
  *)
    echo "错误：--type 必须为 pc、h5 或 both，当前值: $TYPE" >&2
    exit 1
    ;;
esac

if [ ! -d "$LIBRARY_DIR" ]; then
  echo "错误：库目录不存在: $LIBRARY_DIR" >&2
  exit 1
fi

LIBRARY_DIR="$(cd "$LIBRARY_DIR" && pwd)"

if [ ! -f "$LIBRARY_DIR/package.json" ]; then
  echo "错误：未找到 package.json: $LIBRARY_DIR/package.json" >&2
  exit 1
fi

if ! (cd "$LIBRARY_DIR" && node -e "
  const fs = require('fs');
  const p = JSON.parse(fs.readFileSync('package.json', 'utf8'));
  const deps = { ...p.dependencies, ...p.devDependencies };
  process.exit(deps['@lcap/builder'] ? 0 : 1);
"); then
  echo "错误：package.json 中未找到 @lcap/builder" >&2
  exit 1
fi

if [ ! -d "$LIBRARY_DIR/node_modules/@lcap/builder" ]; then
  echo "错误：未安装依赖，请执行: npm install --prefix \"$LIBRARY_DIR\"" >&2
  exit 1
fi

prompt_json="$(node -e "console.log(JSON.stringify({ name: process.argv[1], title: process.argv[2], type: process.argv[3] }))" "$NAME" "$TITLE" "$TYPE")"

(cd "$LIBRARY_DIR" && npx lcap-scripts create --component --prompt "$prompt_json")
