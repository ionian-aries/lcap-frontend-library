# [资产名] — Vue2 行为规格

**提取时间**：[DATE]
**源码路径**：[Vue2 源码目录路径]

**资产类型**：component / logic / shared-composable（与 manifest 一致）

- component：填写 Props/Events/Stories/Mixin/第三方 等节
- logic：填写 @NaslLogic 元数据、参数、返回值、边界；Stories/api 节标 N/A
- shared-composable：填写 Mixin 方法、副作用、调用契约；Stories/api 节标 N/A

---

## 概述

| 项 | 内容 |
|:---|:---|
| **组件目录名** | [如 cw_audio_view] |
| **组件标签** | [如 `<cw-audio-view>`] |
| **中文名称** | [如 音频播放器] |
| **核心职责** | [一句话描述] |
| **第三方依赖** | [如 howler.js 2.x、moment.js] |
| **Mixin 依赖** | [列出所有引用的 Mixin 文件名] |
| **Stories 真值来源** | Vite 工程：`block.stories.js` / 旧工程：`docs/blocks.md` |

---

## Props

| 属性名 | 类型（nasl.*） | 默认值（以 api.yaml 为准） | 是否双向绑定 | 验证规则 | 说明 |
|:---|:---|:---|:---|:---|:---|
| value | nasl.core.String | `''` | 是（update:value） | — | 音频 URL |

---

## Events

| 事件名（on+PascalCase） | 参数签名 | 触发条件 |
|:---|:---|:---|
| onPlay | `{ currentTime: nasl.core.Decimal }` | 播放开始时 |

---

## Methods（defineExpose 暴露）

| 方法名 | 参数 | 返回值 | 副作用描述 |
|:---|:---|:---|:---|
| reload | — | void | 重新加载音频源 |

---

## Slots

| 插槽名 | 作用域变量 | 用途 |
|:---|:---|:---|
| slotDefault | — | 默认内容 |
| slotItem | `:item` `:index`（Current<T>） | 列表项 |

---

## 响应式状态

| 状态 | 来源（data/computed） | 依赖链 | 说明 |
|:---|:---|:---|:---|
| isPlaying | data → ref | — | 播放状态标识 |
| duration | computed | value prop → howler.duration() | 总时长 |

---

## 生命周期行为

| 生命周期 | 行为描述 |
|:---|:---|
| mounted | 初始化第三方实例（注意：是否在 ready 回调内） |
| beforeDestroy | 销毁第三方实例、移除 DOM 监听 |
| watch（哪些） | `value` → deep:false, immediate:true → 重新加载 |

---

## Mixin 调用点分析

> 规则（→ §mixin-to-composable）：无调用不迁移。

| Mixin 文件 | 方法/属性 | 本组件是否调用 | 调用位置 | 迁移目标 |
|:---|:---|:---|:---|:---|
| emitter.js | $emitPrevent | ✓ | methods.handleUpload | emitPrevent 工具函数 |
| emitter.js | $on / $off | ✗ | — | 不迁移 |
| support.js | formatDuration | ✓ | computed.displayTime | useAudio composable |

---

## 第三方集成

| 库名 | 版本 | 初始化方式 | 配置项 | 销毁方式 |
|:---|:---|:---|:---|:---|
| howler.js | ^2.2.0 | `new Howl({...})` 在 ready 回调内 | src, volume, format | howl.unload() |

---

## 全局注册

| 组件名（app.component 键） | 对应导出 | 来源 |
|:---|:---|:---|
| CwAudioView | `export { default as CwAudioView }` | src/components/index.ts |

---

## Block Stories 真值

```javascript
// 来源：[文件路径]
export const Default = {
  name: '默认',
  render: () => ({ template: `<cw-audio-view value="..."></cw-audio-view>` })
};
```

---

## Example Stories 真值

```javascript
// 来源：[文件路径]
// 每个 story 对应一个主要功能
export const BasicPlayback = { ... };
export const VolumeControl = { ... };
```

---

## 注意事项

- [从 Vue2 源码中发现的特殊行为、边界条件、已知 hack]
- [CSS 属性选择器依赖的 prop（如 `[display="inline"]`）]
- [Vue2 中未在 props 声明但通过 $attrs 透传的属性]
