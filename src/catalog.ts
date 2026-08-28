/**
 * 领域目录元数据（单一数据源）
 *
 * 同一份数据同时驱动：
 * 1. `ctx.skills` 提供者注册的领域 Skill（description / whenToUse 面向模型目录）；
 * 2. Web 客户端「UI 设计」面板的领域卡片（title / icon / summary / palette / screens / prompt）。
 */
export interface DomainInfo {
	/** kebab-case skill 名（即注册名，也是 assets/skills/<id>.md 文件名）。 */
	readonly id: string
	/** 面板展示用的中文标题。 */
	readonly title: string
	/** 生活领域分类。 */
	readonly category: '消费交易' | '生活服务' | '健康家庭' | '内容娱乐' | '办公教育'
	/** 面板卡片图标（emoji，仅客户端展示用）。 */
	readonly icon: string
	/** 一句话摘要（面板卡片 + 模型目录 description 的基础）。 */
	readonly summary: string
	/** 推荐色板（面板展示，4–6 个 hex）。 */
	readonly palette: readonly string[]
	/** 核心页面（用于生成设计需求模板）。 */
	readonly screens: string
	/** 模型目录中的 skill description。 */
	readonly description: string
	/** 模型路由提示。 */
	readonly whenToUse: string
}

export const DOMAINS: readonly DomainInfo[] = [
	{
		id: 'design-ecommerce',
		title: '电商零售',
		category: '消费交易',
		icon: '🛒',
		summary: '综合/垂直/生鲜/跨境/奢侈品/二手电商全链路设计',
		palette: ['#FF5000', '#FFB800', '#FF1F49', '#F7F8FA', '#111827'],
		screens: '首页导购、分类、搜索结果、商品详情(PDP)、购物车、结算、订单、我的',
		description:
			'电商零售 UI/UX 设计指南：综合/垂直/生鲜/跨境/奢侈品/二手电商。覆盖首页导购、搜索、商品详情(PDP)、购物车、结算全链路；给出活力橙/生鲜绿/奢华暗色三套语义色板、商品卡片/价格组件/SKU选择器/倒计时等特色组件、加购动效、紧迫感与信任建立等转化模式。',
		whenToUse: '设计电商类产品界面（购物、下单、秒杀、详情页、购物车等）。'
	},
	{
		id: 'design-food-delivery',
		title: '餐饮外卖',
		category: '消费交易',
		icon: '🍜',
		summary: '外卖点餐/到店/菜谱/品牌点单小程序的食欲化设计',
		palette: ['#FF6B35', '#FFB800', '#FF1F49', '#FFF9F5', '#1F1308'],
		screens: '首页(定位+商家流)、商家详情(吸顶菜单)、点餐购物车(凑单)、订单跟踪(骑手地图)、到店扫码点餐',
		description:
			'餐饮外卖 UI/UX 设计指南：外卖点餐、到店餐饮、菜谱、品牌点餐小程序。覆盖首页商家信息流、吸顶菜单商家详情、凑单购物车、骑手地图订单跟踪等核心页；给出食欲暖橙白与高端暗色金色板、满减凑单进度、等餐倒计时等特色组件。',
		whenToUse: '设计外卖/餐饮类产品界面（点餐、凑单、订单跟踪、扫码点餐等）。'
	},
	{
		id: 'design-finance-banking',
		title: '金融理财',
		category: '消费交易',
		icon: '💰',
		summary: '银行/支付/证券/保险/记账——资金安全与数据清晰并重',
		palette: ['#0F4C81', '#2563EB', '#E11D48', '#F5F7FA', '#0B1F33'],
		screens: '资产总览、账单流水、转账/支付、理财超市、行情K线、安全中心',
		description:
			'金融理财 UI/UX 设计指南：银行 App、支付、证券、基金、保险、记账。覆盖资产总览、账单、转账支付、理财、行情等核心页；强调资金操作双确认、金额精度（等宽数字）、盈亏颜色市场惯例（A股红涨绿跌/美股绿涨红跌）、隐私与防骗。',
		whenToUse: '设计金融/支付/理财/证券/保险/记账类产品界面。'
	},
	{
		id: 'design-travel-tourism',
		title: '旅行出游',
		category: '生活服务',
		icon: '✈️',
		summary: '机票/酒店/民宿/攻略/当地玩乐的预订全流程',
		palette: ['#2196F3', '#00B8A9', '#FF8F1F', '#F6FAFE', '#0F2A43'],
		screens: '搜索(目的地+日期)、结果列表(价格日历)、酒店/房源详情、预订流程、订单管理、行程规划',
		description:
			'旅行出游 UI/UX 设计指南：机票/火车票、酒店、民宿、攻略、当地玩乐。覆盖搜索、价格日历、房源详情、预订流程、订单管理等核心页；强调价格明细透明、取消政策清晰、日期选择器触控友好、跨时区与国际场景。',
		whenToUse: '设计旅行/出行预订类产品界面（订票、订房、攻略、行程规划等）。'
	},
	{
		id: 'design-mobility-transport',
		title: '出行交通',
		category: '生活服务',
		icon: '🚕',
		summary: '打车/地图导航/公交/共享出行的状态机设计',
		palette: ['#1E6FFF', '#00C9A7', '#FF9F1C', '#F5F7FA', '#10243E'],
		screens: '地图主界面、叫车流程(定位→车型→接单→行程→支付)、导航页、路线规划、公交实时、安全中心',
		description:
			'出行交通 UI/UX 设计指南：网约车、地图导航、公交地铁、共享单车、停车缴费。以地图可读性为第一优先，覆盖叫车全状态机（待接单/已接单/行程中/待支付）、实时路况、安全中心；强调驾驶场景大字、单手操作、定位与价格预估的诚实表达。',
		whenToUse: '设计出行/交通/地图类产品界面（叫车、导航、公交查询等）。'
	},
	{
		id: 'design-real-estate',
		title: '房产家居',
		category: '生活服务',
		icon: '🏠',
		summary: '找房/租房/装修/家居灵感的信任导向设计',
		palette: ['#1B7A5A', '#0F766E', '#B98A2F', '#F7F8F5', '#14231E'],
		screens: '房源列表(列表/地图)、房源详情(VR/户型图)、筛选、预约看房、经纪人对话、装修案例、贷款计算器',
		description:
			'房产家居 UI/UX 设计指南：找房/租房/二手房/装修/家居灵感。覆盖列表与地图双视图、VR 看房、户型图、多级筛选、看房预约等核心页；真实房源与信任是生命线，强调价格透明、筛选不过载、经纪人打扰克制。',
		whenToUse: '设计房产/租房/装修/家居类产品界面。'
	},
	{
		id: 'design-public-services',
		title: '政务民生',
		category: '生活服务',
		icon: '🏛️',
		summary: '政务办事/城市服务/缴费——中老年友好的官方感设计',
		palette: ['#1D6BF3', '#3E8EFF', '#0FA47F', '#F4F7FC', '#10233F'],
		screens: '办事大厅(服务宫格)、事项详情(材料/流程)、多步办理表单、进度查询、电子证照卡包、通知',
		description:
			'政务民生 UI/UX 设计指南：政务办事、交管、社保公积金、缴费、城市服务。覆盖办事大厅、多步表单、进度时间线、电子证照等核心页；中老年友好为第一优先级（大字号/大按钮/口语化文案），强调隐私授权明示、不可逆操作双确认、无障碍 WCAG AA。',
		whenToUse: '设计政务/公共服务/缴费/城市服务类产品界面。'
	},
	{
		id: 'design-health-fitness',
		title: '健康运动',
		category: '健康家庭',
		icon: '🏃',
		summary: '跑步/健身/冥想/睡眠/健康数据的激励式设计',
		palette: ['#22C55E', '#84CC16', '#FB923C', '#F8FAF8', '#14231A'],
		screens: '今日概览(活动圆环)、运动记录、课程库与播放、打卡社区、数据报表、目标设置',
		description:
			'健康运动 UI/UX 设计指南：运动健身、跑步、冥想、睡眠、健康数据、卡路里。覆盖活动圆环、课程播放、打卡日历、数据趋势等核心页；激励与隐私平衡（成就不过度施压、健康数据授权明示）、运动中动效克制、锁屏计时呈现。',
		whenToUse: '设计运动/健康/健身/冥想/睡眠记录类产品界面。'
	},
	{
		id: 'design-healthcare',
		title: '医疗健康',
		category: '健康家庭',
		icon: '🏥',
		summary: '在线问诊/挂号/用药/慢病管理的专业可信设计',
		palette: ['#0EA5E9', '#14B8A6', '#3B82F6', '#F5FAFC', '#0F2A33'],
		screens: '问诊入口(症状自检)、问诊会话、医生主页、挂号(医院/科室/号源)、处方购药、报告解读、用药提醒',
		description:
			'医疗健康 UI/UX 设计指南：在线问诊、挂号、互联网医院、用药提醒、慢病管理、报告解读。信任与专业是生命线（医生资质、免责与紧急提示）；中老年友好大字号，隐私（病历/处方）保护，挂号缴费误操作防护。',
		whenToUse: '设计医疗/问诊/挂号/用药/慢病管理类产品界面。'
	},
	{
		id: 'design-smart-home-iot',
		title: '智能家居',
		category: '健康家庭',
		icon: '🏡',
		summary: '设备控制/安防/场景自动化的物联网控制台设计',
		palette: ['#3B82F6', '#22D3EE', '#A78BFA', '#0E1116', '#EDEFF2'],
		screens: '首页设备总览(房间分组)、设备控制页、场景、自动化规则编辑、安防中心、家庭成员管理',
		description:
			'智能家居 IoT UI/UX 设计指南：米家/智慧生活类设备控制、安防、场景自动化。覆盖设备卡片、滑杆控制、场景与自动化编辑、摄像头安防等核心页；强调设备离线状态诚实表达、控制响应乐观更新与回滚、隐私授权、深色主题状态色可读。',
		whenToUse: '设计智能家居/物联网/安防/设备控制类产品界面。'
	},
	{
		id: 'design-entertainment',
		title: '影音娱乐',
		category: '内容娱乐',
		icon: '🎬',
		summary: '长/短视频/音乐/直播/游戏的沉浸式暗色设计',
		palette: ['#EC4141', '#FB7299', '#FFD24D', '#0F0F13', '#F2F2F4'],
		screens: '沉浸播放页、推荐信息流、片单/歌单、搜索、直播房间、弹幕',
		description:
			'影音娱乐 UI/UX 设计指南：长视频、短视频、音乐、直播、游戏社区、阅读。覆盖沉浸播放页、推荐流、歌单、弹幕等核心页；暗色沉浸为主，强调暗色对比度、自动播放默认关闭、弹幕防遮挡、倍速与字幕同步、会员权益表达清晰。',
		whenToUse: '设计视频/音乐/直播/游戏/阅读类产品界面。'
	},
	{
		id: 'design-social-community',
		title: '社交社区',
		category: '内容娱乐',
		icon: '💬',
		summary: 'IM/兴趣社区/婚恋/问答的互动粘性设计',
		palette: ['#4D6BFE', '#7C5CFC', '#FF6B9D', '#F7F8FA', '#111827'],
		screens: '会话列表、聊天窗口、信息流、个人主页、群聊、直播互动',
		description:
			'社交社区 UI/UX 设计指南：即时通讯、兴趣社区、婚恋社交、问答。覆盖聊天气泡、输入增强栏、信息流、关注关系等核心页；强调未读表达克制、输入区安全区、深色模式气泡对比、消息已读语义、骚扰防护与青少年模式。',
		whenToUse: '设计社交/社区/IM/论坛/问答类产品界面。'
	},
	{
		id: 'design-news-media',
		title: '新闻资讯',
		category: '内容娱乐',
		icon: '📰',
		summary: '资讯流/深度阅读/播客的编辑感与沉浸阅读设计',
		palette: ['#E03131', '#1F2937', '#F59E0B', '#FAFAF8', '#1A1A1A'],
		screens: '信息流(推荐/关注/热榜)、文章详情、评论、播客播放页、沉浸阅读模式、创作后台',
		description:
			'新闻资讯 UI/UX 设计指南：资讯聚合、深度媒体、播客、RSS。覆盖信息流、热榜、正文排版、评论楼、播客播放等核心页；阅读体验决定深度用户留存，强调正文排版（行高/图注/字号可调）、广告克制与标注、暗色与沉浸阅读、播客后台播放状态。',
		whenToUse: '设计新闻/资讯/阅读/播客类产品界面。'
	},
	{
		id: 'design-productivity-office',
		title: '办公效率',
		category: '办公教育',
		icon: '📝',
		summary: '协作文档/待办/日历/笔记的效率与键盘优先设计',
		palette: ['#3B82F6', '#64748B', '#8B5CF6', '#F8FAFC', '#0F172A'],
		screens: '文档列表与编辑器、协作文档(多光标/评论/版本)、四象限待办、日历、笔记收集、文件管理',
		description:
			'办公效率 UI/UX 设计指南：协作文档、待办、日历、笔记、网盘、邮箱。编辑器与清单是效率核心，键盘效率与快捷键是专业用户关键诉求；强调工具栏折叠、多光标归属、同步失败提示、信息密度可调、大文档性能。',
		whenToUse: '设计文档/协同/待办/日历/笔记/网盘类产品界面。'
	},
	{
		id: 'design-education-learning',
		title: '教育学习',
		category: '办公教育',
		icon: '🎓',
		summary: '网课/刷题/背单词/职教的学习闭环设计',
		palette: ['#3B82F6', '#10B981', '#F59E0B', '#F8FAFD', '#14213D'],
		screens: '课程列表/详情、课程播放(视频+讲义+笔记)、打卡日历、题库/练习、错题本、成就',
		description:
			'教育学习 UI/UX 设计指南：K12 网课、职业教育、背单词、刷题、语言学习。打卡闭环与连续学习是留存引擎，播放页与练习页是功能核心；强调进度同步、打卡宽恕机制、视频自适应清晰度、解析同屏、未成年人保护。',
		whenToUse: '设计教育/网课/刷题/背单词/考试类产品界面。'
	},
	{
		id: 'design-enterprise-saas',
		title: '企业服务',
		category: '办公教育',
		icon: '🏢',
		summary: 'CRM/项目管理/客服/BI 后台的高密度效率设计',
		palette: ['#2563EB', '#475569', '#0EA5E9', '#F6F8FA', '#0F172A'],
		screens: '工作台/仪表盘、数据列表(表格+筛选+批量)、详情、看板、审批流、报表',
		description:
			'企业服务 SaaS UI/UX 设计指南：CRM、企业 IM、项目管理、客服工单、BI 后台。仪表盘与列表页是 B2B 效率核心；强调数据表格（固定列/虚拟滚动/批量操作）、信息密度可调、键盘导航、权限表达、审批状态流转、空状态引导。',
		whenToUse: '设计企业服务/SaaS/后台管理/CRM/项目管理类产品界面。'
	}
] as const

/** 领域面板卡片展示所需的最小投影。 */
export interface DomainCard {
	readonly id: string
	readonly title: string
	readonly category: DomainInfo['category']
	readonly icon: string
	readonly summary: string
	readonly palette: readonly string[]
	readonly screens: string
}

/** 生成该领域的「一键设计需求模板」。 */
export function domainPrompt(domain: DomainInfo): string {
	return [
		`请为【${domain.title}】类产品设计一套完整的 UI 方案。`,
		`目标场景：${domain.summary}。`,
		`核心页面：${domain.screens}。`,
		'要求：1) 先输出设计系统——风格方向、完整语义色板令牌（primary/secondary/accent/背景/文字/卡片/边框/危险色，含 hex）、字体搭配、间距/圆角/动效令牌；2) 再逐屏给出信息架构、布局与组件方案，包含 loading/empty/error 状态；3) 关键交互与动效给出时长与反馈；4) 最后输出可直接实现的 HTML+Tailwind（或指定技术栈）代码。',
		'请遵循 ui-design-master 的十大优先级规则，并加载对应领域 Skill 获取领域规范。'
	].join('\n')
}
