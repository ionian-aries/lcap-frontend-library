#!/usr/bin/env bash
# 创建逻辑函数文件
# 用法: create-logic-files.sh --library-dir <库根> --name <函数名 snake_case> --title <逻辑中文标题> [--type pc|h5|both]

set -e

LIBRARY_DIR=""
NAME=""
TITLE=""
TYPE="pc"

usage() {
  echo "用法: $0 --library-dir <库根> --name <函数名 snake_case> --title <逻辑中文标题> [--type pc|h5|both]" >&2
  echo "函数名仅允许小写字母与下划线" >&2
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
  echo "错误：函数名仅允许小写字母与下划线，当前值: $NAME" >&2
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

CAMEL_NAME=$(node -e "
  const name = process.argv[1];
  const camel = name.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
  console.log(camel);
" "$NAME")

LOGIC_DIR="$LIBRARY_DIR/src/logics"
LOGIC_FILE="$LOGIC_DIR/$NAME.ts"
INDEX_FILE="$LOGIC_DIR/index.ts"
TEST_FILE="$LOGIC_DIR/__tests__/$NAME.spec.ts"

if [ -f "$LOGIC_FILE" ]; then
  echo "错误：逻辑文件已存在: $LOGIC_FILE" >&2
  exit 1
fi

mkdir -p "$LOGIC_DIR"
mkdir -p "$LOGIC_DIR/__tests__"

cat > "$LOGIC_FILE" <<EOF
import '@nasl/types';

/**
 * @NaslLogic
 * @title $TITLE
 * @description TODO
 * @type $TYPE
 */
export function $CAMEL_NAME() {
  // TODO
}
EOF

if [ ! -f "$INDEX_FILE" ]; then
  touch "$INDEX_FILE"
fi

EXPORT_LINE="export { $CAMEL_NAME } from './$NAME';"
if ! grep -qF "$EXPORT_LINE" "$INDEX_FILE" 2>/dev/null; then
  echo "$EXPORT_LINE" >> "$INDEX_FILE"
fi

cat > "$TEST_FILE" <<EOF
import { describe, it } from 'vitest';
import { $CAMEL_NAME } from '../$NAME';

describe('$CAMEL_NAME', () => {
  it('TODO', () => {
    // TODO
  });
});
EOF

echo "已创建逻辑文件:"
echo "  $LOGIC_FILE"
echo "  $INDEX_FILE (已追加导出)"
echo "  $TEST_FILE"
