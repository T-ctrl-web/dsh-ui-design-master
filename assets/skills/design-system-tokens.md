# 设计系统与设计令牌（design-system-tokens）

> 本 Skill 是 dsh-ui-design-master 插件的通用能力。需要搭建设计系统、定义色彩/字体/间距/圆角/阴影/动效令牌、或保证多页面视觉一致性时加载。先读 `ui-design-master` 总纲。

## 适用场景

新项目初始化设计系统；把散落的 hex/字号/间距收敛成令牌；多端（Web/iOS/Android）统一视觉规范；审查设计一致性；为组件库（shadcn/Arco/Ant）生成主题配置。

## 1. 令牌分层架构

三层令牌，禁止跨层引用裸值：

1. **原始令牌（Primitive）**：`--gray-50: #F9FAFB`、`--blue-500: #3B82F6`、`--font-sans: Inter` 等。只有值，无语义。
2. **语义令牌（Semantic）**：`--color-primary: var(--blue-500)`、`--color-bg-surface: var(--gray-50)`、`--text-body: var(--gray-900)`。含义稳定，主题切换只改这一层。
3. **组件令牌（Component）**：`--btn-bg: var(--color-primary)`、`--btn-radius: var(--radius-md)`。组件只消费组件令牌或语义令牌。

主题（浅色/深色）通过覆盖语义层实现，组件零改动。

## 2. 色彩令牌体系（最小集）

| 令牌 | 用途 | 浅色建议 | 深色建议 |
|---|---|---|---|
| `primary` / `on-primary` | 主品牌色 / 其上文字图标 | `#2563EB` / `#FFFFFF` | `#3B82F6` / `#FFFFFF` |
| `secondary` | 次强调（选中/次级按钮） | `#EFF6FF` | `#1E3A8A` |
| `accent` | CTA 强调 | `#F97316` | `#FB923C` |
| `background` / `foreground` | 页面底 / 主文字 | `#F8FAFC` / `#0F172A` | `#0B1120` / `#F1F5F9` |
| `card` / `card-foreground` | 卡片 / 卡内文字 | `#FFFFFF` / `#0F172A` | `#111827` / `#E5E7EB` |
| `muted` / `muted-foreground` | 弱化底 / 次要文字 | `#F1F5F9` / `#64748B` | `#1E293B` / `#94A3B8` |
| `border` | 描边分隔 | `#E2E8F0` | `#1F2937` |
| `destructive` / `on-destructive` | 危险操作 | `#DC2626` / `#FFFFFF` | `#EF4444` / `#FFFFFF` |

规则：
- 主文字对背景 ≥ 4.5:1；次要文字 ≥ 4.5:1（大字号/非文本 3:1）；功能色配图标/文字。
- 深色模式：**降饱和 + 提亮**的变体，不是简单反色；独立测对比度。
- 同屏主色 ≤ 3 个；成功/警告/错误各 1 个语义色，全局唯一。
- 色盲友好：红绿不单独传义（叠加图形/文字），或用蓝橙替代红绿。

## 3. 字体令牌

| 令牌 | 值建议 | 用途 |
|---|---|---|
| `--font-sans` | `Inter, "Noto Sans SC", system-ui` | 正文/界面 |
| `--font-display` | `Poppins / 思源黑体 / Playfair Display` | 标题 |
| `--font-mono` | `JetBrains Mono, ui-monospace` | 代码/数字 |
| `--text-xs..--text-3xl` | 12/14/16/18/20/24/32/40 | 字号阶梯 |

规则：正文 ≥ 16px、行高 1.5–1.75；行长 65–75 字符；数字用 `tabular-nums`（价格、表格、倒计时）；中文字体优先可商用（思源黑体/霞鹜文楷/鸿蒙）。

## 4. 间距、圆角、阴影、层级

- **间距**：4/8pt 增量。紧凑（仪表盘）8–32；常规 16–64；宽松（营销）24–96。令牌：`--space-1..8`。
- **圆角**：`--radius-sm: 6`、`--radius-md: 8`、`--radius-lg: 12`、`--radius-xl: 16`、`--radius-full: 999`。按钮 8、卡片 12–16、弹层 16–20、胶囊 999。
- **阴影**：`--shadow-sm: 0 1px 2px rgba(0,0,0,.05)`、`--shadow-md: 0 4px 12px rgba(0,0,0,.08)`、`--shadow-lg: 0 12px 32px rgba(0,0,0,.12)`。只从这 3 级取，禁止手写随机阴影。
- **z-index**：分层令牌 `--z-base: 0 / --z-sticky: 10 / --z-overlay: 20 / --z-modal: 40 / --z-toast: 100 / --z-tooltip: 1000`。
- **动效**：`--duration-fast: 150ms / --duration-base: 250ms / --duration-slow: 400ms`；`--ease-in: cubic-bezier(.4,0,1,1)`（离场）、`--ease-out: cubic-bezier(0,0,.2,1)`（进场）、`--ease-spring: cubic-bezier(.34,1.56,.64,1)`。

## 5. 状态与变体

每个组件必须定义：`default / hover / pressed(active) / focused / disabled / loading / empty / error`。规则：
- 按压态用颜色/透明度/轻微位移表达，**不得引起布局位移**。
- 禁用：不透明度 0.38–0.5 + 无交互 + `disabled` 语义。
- 焦点：可见焦点环 2–4px，色 `focus-ring: var(--color-primary)` 半透明。
- 深浅色两套主题的交互态**等强度**，不能只在浅色定义。

## 6. 设计系统落地

- Web：CSS 变量 + Tailwind `tailwind.config`（colors/fontFamily/boxShadow/borderRadius 映射到令牌）；shadcn 用 `CSS variables` 主题方案。
- 组件库：每个组件消费令牌；提供 light/dark 双主题 token 文件。
- 校验：对比度工具（WCAG AA）；色盲模拟；字号放大 200% 不破版；`prefers-reduced-motion` 下动效全部可关。

## 7. 一致性审计清单

- [ ] 全站无裸 hex/裸数值（grep 检查 `#` 与魔数）
- [ ] 字号只来自阶梯；间距只来自 4/8 节奏
- [ ] 阴影/圆角/动效只来自令牌
- [ ] 深浅色双主题都过对比度
- [ ] 每个组件有 8 态定义
- [ ] 图标同族（一套图标库、统一 stroke-width 1.5–2px）

## 8. 实现要点

```css
:root {
  --color-primary: #2563EB; --on-primary: #FFF;
  --bg: #F8FAFC; --fg: #0F172A;
  --radius-md: 8px; --space-4: 16px; --duration-base: 250ms;
}
.dark { --bg: #0B1120; --fg: #F1F5F9; }
```
Tailwind 映射：`colors: { primary: 'rgb(var(--color-primary) / <alpha-value>)' }`；深色用 `@media (prefers-color-scheme: dark)` 或 `.dark` 类切换。
