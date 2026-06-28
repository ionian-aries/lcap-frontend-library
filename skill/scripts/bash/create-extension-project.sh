#!/usr/bin/env bash
# 创建扩展依赖库工程
# 用法: create-extension-project.sh --name <库名> --title <中文标题> --target-dir <放置目录> [--template vue3|vue2]

set -e

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

NAME=""
TITLE=""
TARGET_DIR=""
TEMPLATE="vue3"

usage() {
  echo "用法: $0 --name <库名> --title <中文标题> --target-dir <放置目录> [--template vue3|vue2]" >&2
  echo "库名仅允许小写字母与下划线" >&2
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --name)
      NAME="$2"
      shift 2
      ;;
    --title)
      TITLE="$2"
      shift 2
      ;;
    --target-dir)
      TARGET_DIR="$2"
      shift 2
      ;;
    --template)
      TEMPLATE="$2"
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

if [ -z "$NAME" ] || [ -z "$TITLE" ]; then
  echo "错误：缺少 --name 或 --title" >&2
  usage
  exit 1
fi

if [ -z "$TARGET_DIR" ]; then
  echo "错误：缺少 --target-dir 参数" >&2
  usage
  exit 1
fi

if ! [[ "$NAME" =~ ^[a-z_]+$ ]]; then
  echo "错误：库名仅允许小写字母与下划线，当前值: $NAME" >&2
  exit 1
fi

case "$TEMPLATE" in
  vue2|vue3) ;;
  react)
    echo "错误：暂不支持 react 建库，请使用 --template vue2 或 vue3" >&2
    exit 1
    ;;
  *)
    echo "错误：--template 必须为 vue2 或 vue3，当前值: $TEMPLATE" >&2
    exit 1
    ;;
esac

mkdir -p "$TARGET_DIR"
TARGET_DIR_ABS="$(cd "$TARGET_DIR" && pwd)"

prompt_json="$(node -e "
  console.log(JSON.stringify({
    packageName: process.argv[1],
    title: process.argv[2],
    template: process.argv[3],
  }));
" "$NAME" "$TITLE" "$TEMPLATE")"

(
  cd "$TARGET_DIR_ABS"
  npm create lcap-extension@latest -- --name "$NAME" --prompt "$prompt_json"
)

LIBRARY_DIR="$TARGET_DIR_ABS/$NAME"
if [ ! -f "$LIBRARY_DIR/package.json" ]; then
  echo "错误：未找到新建工程：$LIBRARY_DIR/package.json" >&2
  exit 1
fi

SETUP_JS="${SCRIPT_DIR}/../node/setup-extension-project.mjs"
if [ ! -f "$SETUP_JS" ]; then
  echo "错误：未找到 setup-extension-project.mjs：$SETUP_JS" >&2
  exit 1
fi

node "$SETUP_JS" "$LIBRARY_DIR"

echo "libraryDir=$LIBRARY_DIR"
echo "template=$TEMPLATE"
