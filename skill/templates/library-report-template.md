# [库名] — 库级迁移验证报告

**验证时间**：[ISO 8601]
**library_status**：🏁 library-verified / ❌ FAIL
**触发方式**：自动（末资产 verified）/ 显式 `--finalize-library`

---

## 资产统计

| 类型 | 总数 | ✅ verified | 🚫 blocked |
|------|------|-------------|------------|
| component | | | |
| logic | | | |
| shared-composable | | | |

---

## 三门禁证据（库级）

| 命令 | 退出码 | 结果摘要 |
|:---|:---|:---|
| `npm run test` | | |
| `npm run build` | | |
| `npm run test:e2e` | | N/A 若无可 E2E 组件 |

---

## 产物验证（4 项，与 create BUILD-VERIFY 一致）

| # | 检查项 | 结果 | 证据 |
|:--|:---|:---|:---|
| 1 | package.json name/version | | |
| 2 | nasl.extension.json 存在 | | |
| 3 | ZIP 产物存在 | | |
| 4 | viewComponents 全量非空 | | |

---

## 阻塞资产

| 资产名 | 状态 | 原因 |
|:---|:---|:---|
| — | — | 无 |

---

## 总体结论

**PASS** / **CONDITIONAL PASS** / **FAIL**

**说明**：[如有 CONDITIONAL PASS，列出 ⚠️ 机制差异引用各资产 report.md]
