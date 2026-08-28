/**
 * dsh-ui-design-master 宿主端
 *
 * - 注册 Skill 提供者：把包内 23 个 UI/UX 设计 Skill（总纲 + 16 生活领域 + 6 通用能力）
 *   注入 `ctx.skills`，模型可通过 skill 工具加载。
 * - 注册设置命名空间：设置 → 插件配置 → UI 设计大师，可整体开关与按领域筛选。
 * - 注册 Web API：`/ui-design/api/catalog` 向客户端面板提供领域目录。
 */
import { settingsNamespace } from '@deepseek-ai/dsh-settings'
import z from 'schemastery'
import { DOMAINS, domainPrompt, type DomainCard } from './catalog'
import { registerSkillProvider, ALL_SKILL_META } from './skills'

/** 设置命名空间 id（同时是加载器配置 id）。 */
const NS = 'ui-design-master'

/** 用户可编辑的设置：整体开关 + 启用的领域（空 = 全部）。 */
const SettingsSchema = z.object({
	enabled: z.boolean().default(true),
	domains: z.array(z.string()).default([])
})

/** cordis 插件名。 */
const name = 'ui-design-master'

/** 需要的宿主服务。 */
const inject = ['skills', 'settings', 'webServer', 'webRuntime']

/** 插件配置（loader 行级配置，与设置同构）。 */
const Config = SettingsSchema

function resolveConfig(config: unknown) {
	const cfg = (config ?? {}) as { enabled?: unknown; domains?: unknown }
	return {
		enabled: cfg.enabled !== false,
		domains: Array.isArray(cfg.domains)
			? cfg.domains.filter((value: unknown): value is string => typeof value === 'string')
			: []
	}
}

function readSettings(ctx: any) {
	try {
		const scope = ctx.get('settings')
		if (scope === undefined) return null
		const ns = settingsNamespace(NS)
		const descriptor = scope.describe({ redactSecrets: true }).find((candidate: { ns: unknown }) => candidate.ns === ns)
		const value = descriptor?.value
		return typeof value === 'object' && value !== null ? value : null
	} catch {
		return null
	}
}

/** 由设置推导的 skill 启用判定。 */
function makeIsEnabled(ctx: any): (name: string) => boolean {
	return (skillName: string) => {
		const settings = readSettings(ctx)
		const enabled = settings?.enabled ?? true
		if (!enabled) return false
		const selected = Array.isArray(settings?.domains) && settings.domains.length > 0 ? settings.domains : null
		if (selected === null) return true
		return selected.includes(skillName)
	}
}

/** 客户端面板所需的领域卡片（含一键需求模板）。 */
function buildCards(): DomainCard[] {
	return DOMAINS.map((domain) => ({
		id: domain.id,
		title: domain.title,
		category: domain.category,
		icon: domain.icon,
		summary: domain.summary,
		palette: [...domain.palette],
		screens: domain.screens
	}))
}

function writeJson(res: any, status: number, body: unknown) {
	res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' })
	res.end(JSON.stringify(body))
}

function apply(ctx: any, configValue: unknown) {
	const config = resolveConfig(configValue)

	// 设置命名空间（设置 → 插件配置）
	ctx.inject(['settings'], (sctx: any) => {
		sctx.settings.register(settingsNamespace(NS), SettingsSchema, {
			base: { enabled: config.enabled, domains: config.domains }
		})
	})

	// Skill 提供者（模型可加载的设计技能）
	ctx.effect(() => registerSkillProvider(ctx, makeIsEnabled(ctx)), 'dsh-ui-design-master: register skill provider')

	// Web API：客户端面板数据
	ctx.effect(
		() =>
			ctx.webServer.register({
				kind: 'prefix',
				path: '/ui-design/api',
				handler: async (req: any, res: any) => {
					const origin = req.headers.origin
					const hostUrl = ctx.webRuntime?.hostUrl
					if (typeof origin === 'string' && hostUrl !== undefined) {
						try {
							if (new URL(origin).host !== new URL(hostUrl).host) {
								writeJson(res, 403, { ok: false, error: 'forbidden' })
								return
							}
						} catch {
							writeJson(res, 403, { ok: false, error: 'forbidden' })
							return
						}
					}
					const pathname = new URL(req.url ?? '/', 'http://dsh.internal').pathname
					if (req.method === 'GET' && pathname === '/ui-design/api/catalog') {
						const cards = buildCards()
						const prompts = Object.fromEntries(DOMAINS.map((d) => [d.id, domainPrompt(d)]))
						writeJson(res, 200, {
							ok: true,
							plugin: 'dsh-ui-design-master',
							skills: ALL_SKILL_META.map((m) => ({ name: m.name, whenToUse: m.whenToUse ?? '' })),
							domains: cards,
							prompts
						})
						return
					}
					writeJson(res, 404, { ok: false, error: 'not found' })
				}
			}),
		'dsh-ui-design-master: /ui-design/api routes'
	)
}

export { apply, inject, name, Config }
