/**
 * Skill 提供者：把插件包内的 assets/skills/*.md 注册为 DSH 运行时 Skill。
 *
 * 采用 registerProvider（同步 apply + 异步 get）模式，与 dsh-skill-badge
 * 一致：候选元数据在 apply 时同步给出，正文按需从包内 assets 目录读取，
 * 并暴露 resourceBase（目录）供引用资源解析。
 */
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
// DSH 适配：不运行时 import '@deepseek-ai/dsh-skill'。
// 第三方插件以 link: 方式装进 profile 时，模块从插件自己的真实目录解析，
// 拿不到宿主内置的那份 @deepseek-ai/dsh-skill（它还有 dsh-scope/dsh-llm 等
// peer 依赖）。这里只用到这个打包 skill 提供者的优先级常量，内联即可。
// 取值与 @deepseek-ai/dsh-skill 的 BUNDLED_SKILL_RANK 一致（600）。
import type { SkillCandidate, SkillDefinition, SkillProvider } from '@deepseek-ai/dsh-skill'
import type { Context } from '@deepseek-ai/cordis'
import { DOMAINS } from './catalog'

const BUNDLED_SKILL_RANK = 600

/** 提供者名（保留名之外的唯一标识）。 */
export const PROVIDER_NAME = 'ui-design-master'

/** 包内 assets 目录（resourceBase）。 */
export const ASSETS_DIR = fileURLToPath(new URL('../assets/', import.meta.url))

/** Skill 文件路径（assets/skills/<name>.md）。 */
function skillFileUrl(name: string): URL {
	return new URL(`../assets/skills/${name}.md`, import.meta.url)
}

export interface SkillMeta {
	readonly name: string
	readonly description: string
	readonly whenToUse?: string
}

/** 总纲 + 通用能力技能的元数据（领域技能元数据由 DOMAINS 提供）。 */
const CAPABILITY_META: readonly SkillMeta[] = [
	{
		name: 'ui-design-master',
		description:
			'UI/UX 设计总纲：任何界面设计、UI/UX 决策、视觉审查任务先加载本技能。提供四步工作流（分析→设计系统→细化→交付自检）、10 大优先级规则（无障碍/触控/性能/风格/布局/字体色彩/动效/表单/导航/图表）、交付检查清单，以及覆盖电商、外卖、社交、娱乐、出行、健康、金融、教育、政务等生活各领域产品的子技能导航。',
		whenToUse: '设计、重新设计、审查或修复任何产品界面（App/网页/后台/小程序）；用户要求输出 UI 设计方案、设计系统、视觉风格或界面代码。'
	},
	{
		name: 'design-system-tokens',
		description:
			'设计系统与设计令牌：搭建/收敛色彩、字体、间距、圆角、阴影、层级、动效令牌体系（原始/语义/组件三层），深浅双主题，一致性审计。',
		whenToUse: '搭建设计系统、定义或统一设计令牌、生成主题配置（Tailwind/shadcn 等）、审查视觉一致性。'
	},
	{
		name: 'design-landing-page',
		description:
			'落地页与营销页设计：官网、产品 Landing Page、活动页。覆盖 11 段页面结构、Hero 设计、社会证明、单一主 CTA、定价透明、转化优化与动效规范。',
		whenToUse: '设计官网、落地页、营销/推广页、活动页、作品集首页。'
	},
	{
		name: 'design-logo-brand',
		description:
			'Logo 与品牌视觉：Logo 设计流程、行业图形联想、品牌配色心理学、品牌字体、VI 基础规范（组合/安全区/禁用规范）、跨端一致性审查。',
		whenToUse: '设计 Logo、品牌标识、品牌色板/字体、VI 规范，或审查品牌一致性。'
	},
	{
		name: 'design-data-dashboard',
		description:
			'数据可视化与后台面板：仪表盘结构、图表类型选择、图表设计规则（数据墨比/图例/Tooltip/空错态）、数据表格（排序/批量/虚拟滚动）、数据密度与无障碍。',
		whenToUse: '设计仪表盘、数据后台、BI 报表、监控面板、图表与数据表格。'
	},
	{
		name: 'design-mobile-app',
		description:
			'移动端 App 专业打磨：触控目标（44×44pt）、安全区、iOS/Android 平台规范、深色模式、交互反馈与动效令牌、图标纪律、8 态完整度、移动端交付前终检清单。',
		whenToUse: '交付 iOS/Android/React Native/Flutter App 界面前，或用户反馈 UI「不专业」时。'
	},
	{
		name: 'design-accessibility-ux',
		description:
			'无障碍与体验审计：WCAG 2.2 POUR 四原则、关键检查项（对比度/键盘/标签/颜色传义/焦点遮挡）、审计流程（自动化+键盘+屏幕阅读器）、常见修复速查、审计报告输出。',
		whenToUse: '做无障碍审查、可用性走查、体验审计，或修复可访问性问题（政务/金融/医疗合规场景）。'
	}
]

/** 完整 Skill 元数据（总纲 + 16 领域 + 6 通用能力 = 23 个）。 */
export const ALL_SKILL_META: readonly SkillMeta[] = [
	CAPABILITY_META[0],
	...DOMAINS.map((domain) => ({
		name: domain.id,
		description: domain.description,
		whenToUse: domain.whenToUse
	})),
	...CAPABILITY_META.slice(1)
]

/** 候选元数据 → SkillCandidate。 */
function toCandidate(meta: SkillMeta): SkillCandidate {
	return {
		name: meta.name,
		description: meta.description,
		...(meta.whenToUse !== undefined ? { whenToUse: meta.whenToUse } : {}),
		invocation: { modelInvocable: true, userInvocable: true },
		provider: PROVIDER_NAME,
		source: 'custom',
		resourceBase: { kind: 'directory', path: ASSETS_DIR },
		rank: BUNDLED_SKILL_RANK,
		locator: skillFileUrl(meta.name)
	}
}

/**
 * 注册 Skill 提供者。
 * @param ctx - cordis 上下文（已 inject skills）。
 * @param isEnabled - 按 skill 名过滤（读用户设置），默认全开。
 * @returns 注销函数（由插件 dispose 链路调用）。
 */
export function registerSkillProvider(ctx: Context, isEnabled: (name: string) => boolean): () => void {
	const provider: SkillProvider = {
		name: PROVIDER_NAME,
		async list() {
			const enabled = isEnabled
			return ALL_SKILL_META.filter((meta) => enabled(meta.name)).map(toCandidate)
		},
		async get(candidate) {
			const locator = candidate.locator as URL
			const content = await readFile(locator, 'utf8')
			const definition: SkillDefinition = {
				name: candidate.name,
				description: candidate.description,
				...(candidate.whenToUse !== undefined ? { whenToUse: candidate.whenToUse } : {}),
				invocation: candidate.invocation,
				provider: candidate.provider,
				source: candidate.source,
				resourceBase: candidate.resourceBase,
				content
			}
			return definition
		}
	}
	return ctx.skills.registerProvider(() => provider)
}
