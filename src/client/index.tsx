/**
 * dsh-ui-design-master 客户端：在 dsh-better-sidebar 右侧面板注册「UI 设计」Tab。
 *
 * 面板从宿主 `/ui-design/api/catalog` 拉取领域目录，提供：
 * - 领域卡片（16 个生活领域，按分类分组，可搜索/筛选）
 * - 领域详情（推荐色板、核心页面、设计要点）
 * - 一键复制「设计需求模板」到剪贴板
 */
import { useEffect, useMemo, useState, type CSSProperties } from 'react'

interface DomainCard {
	id: string
	title: string
	category: string
	icon: string
	summary: string
	palette: string[]
	screens: string
}

interface Catalog {
	ok: boolean
	plugin: string
	skills: { name: string; whenToUse: string }[]
	domains: DomainCard[]
	prompts: Record<string, string>
}

const CATEGORY_ORDER = ['消费交易', '生活服务', '健康家庭', '内容娱乐', '办公教育'] as const

const C: Record<string, CSSProperties> = {
	panel: {
		padding: '12px',
		display: 'flex',
		flexDirection: 'column',
		gap: '10px',
		fontSize: '13px',
		lineHeight: 1.5,
		color: 'var(--dsw-alias-label-primary, #e8e8ea)',
		minHeight: '100%',
		boxSizing: 'border-box'
	},
	header: {
		display: 'flex',
		justifyContent: 'space-between',
		alignItems: 'center',
		gap: '8px'
	},
	title: {
		fontSize: '13px',
		fontWeight: 700
	},
	subtitle: {
		fontSize: '11px',
		color: 'var(--dsw-alias-label-tertiary, #9a9aa5)'
	},
	button: {
		font: 'inherit',
		color: 'var(--dsw-alias-label-primary, #e8e8ea)',
		background: 'var(--dsw-alias-bg-layer-3, #2a2a33)',
		border: '1px solid var(--dsw-alias-border-l2, #33333d)',
		borderRadius: '8px',
		padding: '6px 12px',
		cursor: 'pointer',
		fontSize: '12px'
	},
	buttonPrimary: {
		background: 'var(--dsw-alias-brand-primary, #4d6bfe)',
		border: '1px solid transparent',
		color: '#fff'
	},
	input: {
		font: 'inherit',
		width: '100%',
		boxSizing: 'border-box',
		color: 'var(--dsw-alias-label-primary, #e8e8ea)',
		background: 'var(--dsw-alias-bg-layer-3, #2a2a33)',
		border: '1px solid var(--dsw-alias-border-l2, #33333d)',
		borderRadius: '8px',
		padding: '6px 10px',
		fontSize: '12px'
	},
	chips: {
		display: 'flex',
		flexWrap: 'wrap',
		gap: '6px'
	},
	chip: {
		font: 'inherit',
		fontSize: '11px',
		padding: '3px 10px',
		borderRadius: '999px',
		cursor: 'pointer',
		color: 'var(--dsw-alias-label-secondary, #b8b8c0)',
		background: 'var(--dsw-alias-bg-layer-2, #22222a)',
		border: '1px solid var(--dsw-alias-border-l2, #33333d)'
	},
	chipActive: {
		color: '#fff',
		background: 'var(--dsw-alias-brand-primary, #4d6bfe)',
		borderColor: 'transparent'
	},
	grid: {
		display: 'grid',
		gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
		gap: '8px'
	},
	card: {
		background: 'var(--dsw-alias-bg-layer-2, #22222a)',
		border: '1px solid var(--dsw-alias-border-l2, #33333d)',
		borderRadius: '10px',
		padding: '10px',
		cursor: 'pointer',
		display: 'flex',
		flexDirection: 'column',
		gap: '6px',
		transition: 'border-color 120ms'
	},
	cardIcon: { fontSize: '18px' },
	cardTitle: { fontSize: '13px', fontWeight: 600 },
	cardSummary: {
		fontSize: '11px',
		color: 'var(--dsw-alias-label-tertiary, #9a9aa5)',
		display: '-webkit-box',
		WebkitLineClamp: 2,
		WebkitBoxOrient: 'vertical',
		overflow: 'hidden'
	},
	swatches: { display: 'flex', gap: '4px', marginTop: '2px' },
	swatch: { width: '14px', height: '14px', borderRadius: '4px', border: '1px solid rgba(255,255,255,.12)' },
	detail: {
		background: 'var(--dsw-alias-bg-layer-2, #22222a)',
		border: '1px solid var(--dsw-alias-border-l2, #33333d)',
		borderRadius: '10px',
		padding: '12px',
		display: 'flex',
		flexDirection: 'column',
		gap: '10px'
	},
	swatchRow: {
		display: 'flex',
		alignItems: 'center',
		gap: '8px',
		fontSize: '11px'
	},
	swatchLarge: { width: '22px', height: '22px', borderRadius: '6px', border: '1px solid rgba(255,255,255,.12)', flexShrink: 0 },
	hex: { fontFamily: 'ui-monospace, monospace', color: 'var(--dsw-alias-label-secondary, #b8b8c0)' },
	sectionTitle: {
		fontSize: '11px',
		fontWeight: 600,
		color: 'var(--dsw-alias-label-tertiary, #9a9aa5)',
		textTransform: 'uppercase',
		letterSpacing: '0.4px',
		marginBottom: '4px'
	},
	note: {
		fontSize: '11px',
		color: 'var(--dsw-alias-label-tertiary, #9a9aa5)',
		whiteSpace: 'pre-wrap'
	},
	error: { fontSize: '12px', color: '#ff8787', whiteSpace: 'pre-wrap' }
}

function DesignPanel(_props: { visible?: boolean }) {
	const [catalog, setCatalog] = useState<Catalog | null>(null)
	const [loading, setLoading] = useState(true)
	const [loadError, setLoadError] = useState<string | null>(null)
	const [query, setQuery] = useState('')
	const [category, setCategory] = useState<string>('全部')
	const [active, setActive] = useState<DomainCard | null>(null)
	const [copied, setCopied] = useState<string | null>(null)

	const load = async () => {
		setLoading(true)
		try {
			const json = await (await fetch('/ui-design/api/catalog', { headers: { Accept: 'application/json' } })).json()
			if (json.ok !== true) throw new Error(json.error ?? 'bad response')
			setCatalog(json)
			setLoadError(null)
		} catch (error) {
			setLoadError(error instanceof Error ? error.message : String(error))
		} finally {
			setLoading(false)
		}
	}

	useEffect(() => {
		load()
	}, [])

	const filtered = useMemo(() => {
		if (!catalog) return []
		const q = query.trim().toLowerCase()
		return catalog.domains.filter((d) => {
			if (category !== '全部' && d.category !== category) return false
			if (q === '') return true
			return `${d.title} ${d.summary} ${d.screens}`.toLowerCase().includes(q)
		})
	}, [catalog, query, category])

	const copyPrompt = async (domain: DomainCard) => {
		const prompt = catalog?.prompts?.[domain.id]
		if (!prompt) return
		try {
			await navigator.clipboard.writeText(prompt)
			setCopied(domain.id)
			setTimeout(() => setCopied((c) => (c === domain.id ? null : c)), 1600)
		} catch {
			setLoadError('复制失败：剪贴板不可用')
		}
	}

	if (loadError !== null && catalog === null) {
		return (
			<div style={C.panel}>
				<div style={C.error}>{loadError}</div>
				<button style={C.button} onClick={load}>
					重试
				</button>
			</div>
		)
	}

	if (active !== null && catalog !== null) {
		return (
			<div style={C.panel}>
				<div style={C.header}>
					<button style={C.button} onClick={() => setActive(null)}>
						← 返回
					</button>
					<span style={C.subtitle}>{active.category}</span>
				</div>
				<div style={C.detail}>
					<div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
						<span style={{ fontSize: '22px' }}>{active.icon}</span>
						<span style={{ fontSize: '15px', fontWeight: 700 }}>{active.title}</span>
					</div>
					<div style={C.note}>{active.summary}</div>
					<div>
						<div style={C.sectionTitle}>推荐色板</div>
						{active.palette.map((hex) => (
							<div key={hex} style={C.swatchRow}>
								<span style={{ ...C.swatchLarge, background: hex }} />
								<span style={C.hex}>{hex.toUpperCase()}</span>
							</div>
						))}
					</div>
					<div>
						<div style={C.sectionTitle}>核心页面</div>
						<div style={C.note}>{active.screens}</div>
					</div>
					<button style={{ ...C.button, ...C.buttonPrimary }} onClick={() => copyPrompt(active)}>
						{copied === active.id ? '✓ 已复制设计需求模板' : '复制设计需求模板'}
					</button>
				</div>
			</div>
		)
	}

	return (
		<div style={C.panel}>
			<div style={C.header}>
				<div>
					<div style={C.title}>UI 设计大师</div>
					<div style={C.subtitle}>
						{catalog === null ? '加载中…' : `${catalog.domains.length} 个生活领域 · ${catalog.skills.length} 个设计 Skill`}
					</div>
				</div>
				<button style={C.button} onClick={load} disabled={loading}>
					刷新
				</button>
			</div>
			<input
				style={C.input}
				placeholder="搜索领域，如：外卖、金融、教育…"
				value={query}
				onChange={(e) => setQuery(e.target.value)}
			/>
			<div style={C.chips}>
				{['全部', ...CATEGORY_ORDER].map((cat) => (
					<button
						key={cat}
						style={{ ...C.chip, ...(category === cat ? C.chipActive : {}) }}
						onClick={() => setCategory(cat)}
					>
						{cat}
					</button>
				))}
			</div>
			<div style={C.grid}>
				{filtered.map((d) => (
					<div key={d.id} style={C.card} onClick={() => setActive(d)} role="button" tabIndex={0}>
						<div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
							<span style={C.cardIcon}>{d.icon}</span>
							<span style={C.cardTitle}>{d.title}</span>
						</div>
						<div style={C.cardSummary}>{d.summary}</div>
						<div style={C.swatches}>
							{d.palette.slice(0, 5).map((hex) => (
								<span key={hex} style={{ ...C.swatch, background: hex }} />
							))}
						</div>
					</div>
				))}
			</div>
			{filtered.length === 0 && !loading ? <div style={C.note}>没有匹配的领域，换个关键词试试。</div> : null}
			<div style={C.note}>点击领域卡片查看推荐色板与设计要点，并可一键复制完整设计需求模板发给 AI。</div>
		</div>
	)
}

/** 挂载前需要的服务（由 dsh-better-sidebar 客户端提供）。 */
const inject = ['betterSidebar']

/** 稳定 cordis 插件名。 */
const name = 'dsh-ui-design-master'

/** 客户端插件体：注册「UI 设计」Tab 到侧边栏。 */
function apply(ctx: any) {
	ctx.effect(() => {
		return ctx.betterSidebar.registerTab({
			id: 'ui-design-master',
			title: 'UI 设计',
			order: 70,
			single: true,
			icon: (size: number) => (
				<svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
					<circle cx="6.5" cy="6.5" r="2.5" />
					<circle cx="12" cy="10.5" r="2.5" />
					<path d="M4.5 13.5a2.2 2.2 0 0 1 2.2-2.2h.6" />
					<path d="M11.5 3.5c.6.4 1 .9 1.2 1.5" />
					<path d="M2 10.8a2.4 2.4 0 0 1 2.4-2.4c.5 0 .9.2 1.3.4" />
				</svg>
			),
			component: (tabProps: { visible?: boolean }) => <DesignPanel {...tabProps} />
		})
	}, 'dsh-ui-design-master: register UI design tab')
}

export { apply, inject, name }
