# 移动端 App 专业打磨（design-mobile-app）

> 本 Skill 是 dsh-ui-design-master 插件的通用能力。交付 iOS/Android/React Native/Flutter 等原生或跨端 App 界面前加载；用户反馈 UI「不专业」时优先加载。先读 `ui-design-master` 总纲。

## 适用场景

移动 App 界面设计与交付审查、跨端（iOS/Android）一致性、深色模式、安全区适配、触控与手势、动效打磨、交付前终检。

## 1. 触控与目标尺寸

- 触控目标 ≥ **44×44pt**（iOS）/ **48×48dp**（Android）；视觉图标小于此值时扩展命中区域（padding）。
- 相邻目标间距 ≥ 8pt/8dp，防误触。
- 手势只作为增强：关键操作必须有可见控件；避免依赖长按/滑动等隐藏手势。
- 手势冲突：一区域一个主手势；不劫持系统手势（返回滑动、控制中心、通知栏）。

## 2. 安全区与系统栏

- 所有固定 UI（导航栏/Tab 栏/底部 CTA 栏）避开刘海、灵动岛、手势条、圆角。
- 使用平台安全区 API（iOS SafeArea / Android insets）；`min-h-dvh` 而非 `100vh`。
- 滚动内容在固定栏后要预留内容 inset（padding），列表不被遮挡。
- 横屏与平板：内容宽度适中（长文本不加宽到全屏），留白随宽度增大。

## 3. 平台规范（iOS vs Android）

- **导航**：iOS 底部 Tab Bar + 导航栏返回（左箭头）；Android 顶部 App Bar（导航图标/菜单）+ 底部导航/抽屉。
- **控件**：优先系统控件（Button/Pressable/Alert 等）与平台语义；自定义控件要带无障碍角色。
- **返回**：iOS 边缘右滑返回；Android 系统返回键/预测性返回——都不要劫持。
- **字体**：系统字体（SF Pro / Roboto）；字号用系统文字样式（iOS Text Styles / Material Type Roles），支持动态字号。
- **动效**：iOS 弹簧（spring）流体动效；Material 状态层 + 标准时长。

## 4. 深色模式

- 用语义令牌适配，**不是简单反色**；暗色用降饱和提亮变体。
- 浅/深两套分别测对比度：正文 ≥ 4.5:1；分隔线/边框在两套主题都可见（深色下用更亮灰）。
- 交互态（按压/焦点/禁用）两套主题等强度。
- 弹层遮罩（scrim）在真实背景上测：足够隔离前景且前景可读。

## 5. 交互反馈与动效

- 按压反馈 80–150ms 内出现（涟漪/透明度/轻微位移），**不引起布局位移**。
- 动效时长令牌：微交互 150–200ms、页面转场 300–400ms、退场为进场 60–70%。
- 只用 transform/opacity 动画；动效可打断（用户操作立即取消）。
- 尊重 `prefers-reduced-motion`（iOS 减弱动态效果 / Android 移除动画）。
- 页面转场保持空间连续（共享元素、方向性滑动：前进左移、后退右移）。

## 6. 图标与视觉元素

- 图标用矢量（SVG / vector-icons），**禁止 emoji 当图标**；一套图标族（统一 stroke-width 1.5–2px、圆角）。
- 图标尺寸做令牌（sm 16 / md 24 / lg 32），不随机取值。
- 图标语义按使用场景：装饰图标（旁边有文字）隐藏于无障碍树；独立表意图标给文本替代；图标控件给可访问名称与状态。
- 品牌素材用官方资产，不改色改比例。

## 7. 状态完整度

每个可交互元素都有：default / pressed / focused / disabled / loading / empty / error。
- loading：异步按钮禁用 + 转圈/进度；>1s 用骨架屏。
- empty：空列表给「图标+说明+行动按钮」。
- error：错误就近展示 + 重试路径；网络失败给明确重试。
- 表单：可见标签（不用 placeholder 当标签）、就近错误（aria-describedby）、提交 loading→成功/失败、破坏操作确认 + 撤销、输入类型正确（email/tel/number 触发对应键盘）、密码可切换显示、支持自动填充。

## 8. 交付前终检清单（移动端专用）

- [ ] 375px 小屏与横屏实测；平板不破版
- [ ] 触控目标全 ≥ 44pt；间距 ≥ 8pt
- [ ] 安全区全部适配；固定栏不遮挡内容
- [ ] 深浅两套主题独立测对比度
- [ ] reduced-motion 与系统大字号（200%）下不破版
- [ ] 无 emoji 图标；图标同族；官方素材合规
- [ ] 按压反馈 < 150ms 且不位移布局
- [ ] 键盘导航与屏幕阅读器走查；焦点顺序=视觉顺序
- [ ] 手势均有可见替代；系统手势未被劫持
- [ ] 弹窗/底部弹层可关闭（含下滑关闭），有返回路径

## 9. 实现要点

- RN/Flutter：用 SafeArea / MediaQuery 安全区；`minHeight: 44`（`hitSlop` 扩展）；语义令牌走主题。
- Web（移动端网页）：`touch-action: manipulation` 消除 300ms 延迟；`<meta name="viewport" content="width=device-width, initial-scale=1">` 不禁缩放。
- 动态字号：用相对单位/系统样式，不写死 px；长文本允许换行不截断。
- 无障碍：`accessibilityLabel/accessibilityHint`、`accessibilityRole`、`accessible` 齐全；live region 播报异步变化。
