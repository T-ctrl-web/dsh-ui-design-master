/**
 * dsh-ui-design-master 宿主端
 *
 * - 注册 Skill 提供者：把包内 23 个 UI/UX 设计 Skill（总纲 + 16 生活领域 + 6 通用能力）
 *   注入 `ctx.skills`，模型可通过 skill 工具加载。
 * - 注册设置命名空间：设置 → 插件配置 → UI 设计大师，可整体开关与按领域筛选。
 * - 注册 Web API：`/ui-design/api/catalog` 向客户端面板提供领域目录。
 */
import z from '@deepseek-ai/schemastery'
import { DOMAINS, domainPrompt, type DomainCard } from './catalog'
import { registerSkillProvider, ALL_SKILL_META } from './skills'

/**
 * Mark a config field as live-editable. On DSH 0.3 with
 * `@deepseek-ai/schemastery` the parsed value of such a field is a `Volatile`
 * reference (`.get()` returns the current immutable snapshot), so `apply`
 * must unwrap it at the point of use instead of reading it as a plain value.
 */
const volatile = <T extends { volatile(): unknown }>(schema: T): T => schema.volatile() as unknown as T

/** 用户可编辑的设置：整体开关 + 启用的领域（空 = 全部）。 */
const SettingsSchema = z.object({
	enabled: volatile(z.boolean().default(true)),
	domains: volatile(z.array(z.string()).default([]))
})

/** cordis 插件名。 */
const name = 'ui-design-master'

/** 需要的宿主服务。 */
// Settings forms are derived from this plugin's Config by DSH itself; the
// plugin only needs the skill registry and the Web server.
const inject = ['skills', 'webServer']

/** 插件配置（loader 行级配置，与设置同构）。 */
const Config = SettingsSchema

/** Resolve the current value of a possibly-volatile config field. */
function liveValue(value: unknown): unknown {
	if (value !== null && typeof value === 'object' && typeof (value as { get?: unknown }).get === 'function') {
		return (value as { get(): unknown }).get()
	}
	return value
}

function resolveConfig(config: unknown) {
	const cfg = (config ?? {}) as Record<string, unknown>
	const enabled = liveValue(cfg.enabled)
	const domains = liveValue(cfg.domains)
	return {
		enabled: enabled !== false,
		domains: Array.isArray(domains)
			? domains.filter((value: unknown): value is string => typeof value === 'string')
			: []
	}
}

/** 由设置推导的 skill 启用判定。 */
function makeIsEnabled(readConfig: () => { enabled: boolean; domains: string[] }): (name: string) => boolean {
	return (skillName: string) => {
		const settings = readConfig()
		if (!settings.enabled) return false
		const selected = settings.domains.length > 0 ? settings.domains : null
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
	// Skill 提供者（模型可加载的设计技能）
	// Read the live Volatile references on every discovery so a settings edit
	// (settings.update → loader/volatile-update) takes effect immediately.
	ctx.effect(
		() => registerSkillProvider(ctx, makeIsEnabled(() => resolveConfig(configValue))),
		'dsh-ui-design-master: register skill provider'
	)

	// Web API：客户端面板数据
	ctx.effect(
		() =>
			ctx.webServer.register({
				kind: 'prefix',
				path: '/ui-design/api',
				handler: async (req: any, res: any) => {
					const origin = req.headers.origin
					const hostUrl = (ctx.get?.('webRuntime') as { hostUrl?: string } | undefined)?.hostUrl ?? ctx.webServer?.getOrigin?.()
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
