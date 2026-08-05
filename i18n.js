(() => {
  const STORAGE_KEY = "xiii-language";
  const originals = new WeakMap();
  const attributeOriginals = new WeakMap();
  let applying = false;

  const zh = {
    "Tokyo Ghoul Awakening": "东京喰种：觉醒",
    "Local character database": "本地角色数据库",
    "Unit Tools": "角色工具",
    "Unit Archive": "角色档案",
    "Battle Simulator": "战斗模拟器",
    "Damage Simulator": "伤害模拟器",
    "Team Building": "队伍编成",
    "Force Talent Simulator": "势力天赋模拟器",
    "Scene Simulator": "场景模拟器",
    "Scene Enhancement Simulator": "场景强化模拟器",
    "Carnival Banner Simulator": "嘉年华招募模拟器",
    "Potential Wheel Simulator": "潜能转盘模拟器",
    "Potential Wheel Event Simulator": "潜能转盘活动模拟器",
    "Leaks": "数据挖掘",
    "Language": "语言",
    "Presented by ICX (5081)": "由 ICX (5081) 呈现",
    "Unofficial community research": "非官方社区研究",
    "Scene Simulator · XIII Files": "场景模拟器 · XIII Files",
    "Leaks Archive · XIII Files": "数据报告归档 · XIII Files",
    "Data v3-11830 · XIII Files Leaks": "Data v3-11830 · XIII Files 数据报告",

    "Rarity": "稀有度",
    "Faction": "阵营",
    "Sort by": "排序方式",
    "Search by name": "按名称搜索",
    "All": "全部",
    "Default": "默认",
    "All factions": "全部阵营",
    "CCG (High & Low Rank)": "CCG（高阶与低阶）",
    "Anteiku": "安定区",
    "No Org": "无所属",
    "Aogiri Tree": "青桐树",
    "All Characters": "所有角色",
    "CP: highest to lowest": "战力：从高到低",
    "CP: lowest to highest": "战力：从低到高",
    "Release: newest first": "发布日期：最新优先",
    "Release: oldest first": "发布日期：最早优先",
    "Enter a character name": "输入角色名称",
    "shown": "显示",
    "total": "总计",
    "Opening the archive…": "正在打开角色档案…",
    "No units match those filters.": "没有符合筛选条件的角色。",
    "UPCOMING": "即将推出",
    "Close character details": "关闭角色详情",
    "Character Info": "角色信息",
    "Character information": "角色信息",
    "Combat Power": "战斗力",
    "Base Stats": "基础属性",
    "Release Date": "发布日期",
    "Obtained": "获取方式",
    "LR Cell(s)": "LR 细胞",
    "Orb Details": "能力球详情",
    "Exclusive Skill": "专属技能",
    "Skills": "技能",
    "Skill Up Effects": "技能提升效果",
    "Tier 1": "第 1 阶",
    "Tier 2": "第 2 阶",
    "Tier 3": "第 3 阶",
    "Talent Effect": "天赋效果",
    "Active Skill": "主动技能",
    "Passive": "被动",
    "Rank Passive": "升星被动",
    "Gift Upgrade": "赠礼升级",
    "Base": "基础",
    "Max": "最高",
    "No data": "暂无数据",

    "APK-informed quick battle model": "基于 APK 数据的快速战斗模型",
    "Build two independent five-unit teams, then run a one-team-versus-one-team Quick Battle. The same unit may be used once on each opposing side.": "组建两支独立的五人队伍，然后进行一队对一队的快速战斗。双方可以各使用一次相同角色。",
    "APK-AUDITED V2": "APK 已校验 V2",
    "Simulations": "模拟次数",
    "Battle turn limit": "战斗回合上限",
    "Random seed": "随机种子",
    "Populate Teams": "自动填充队伍",
    "Battle": "开始战斗",
    "Apply APK-audited active skills, passive triggers, and Ability Spheres": "应用经 APK 校验的主动技能、被动触发与能力球",
    "100 - quick": "100 - 快速",
    "500 - balanced": "500 - 均衡",
    "1,000 - precise": "1,000 - 精确",
    "Slot 1 = Team Max +6%, Slot 2 = +4%, Slot 3 = +2%, Slot 4 = Team Max. This guarantees the initial highest-to-lowest ATK order. Backup inherits the defeated slot's priority.": "位置 1 = 队伍最高攻击力 +6%，位置 2 = +4%，位置 3 = +2%，位置 4 = 队伍最高攻击力。这样可确保初始攻击力由高到低排列；后备角色继承阵亡位置的优先级。",
    "3.00x CP, ATK, DEF and HP for every unit. Calibrated to supplied game screenshots; exact loadout-specific effects are not claimed.": "所有角色的战斗力、攻击、防御与生命按 3.00 倍模拟。该倍率依据提供的游戏截图校准，不代表每套具体配置的精确效果。",
    "Max RC Cells, Force Talents, Scenes, Potentials, Tactics & equipment": "满级 RC 细胞、势力天赋、场景、潜能、战术与装备",
    "MY TEAM": "我的队伍",
    "ENEMY TEAM": "敌方队伍",
    "ATTACK TEAM · FIRST TURN": "进攻队伍 · 先手",
    "TARGET TEAM · NO TURN": "目标队伍 · 不行动",
    "Clear": "清空",
    "ROUND": "回合",
    "TURN": "回合",
    "CARDS": "卡牌",
    "ON FIELD": "场上",
    "BACKUP SLOT": "后备位",
    "Select unit": "选择角色",
    "Choose a unit": "选择角色",
    "Unit pool": "角色池",
    "Search units": "搜索角色",
    "Search by unit name or title": "按角色名称或称号搜索",
    "Filter units by faction": "按阵营筛选角色",
    "Clear this slot": "清除此位置",
    "Close unit picker": "关闭角色选择",
    "Max Talents": "满天赋",
    "FIRST ACTION": "先手行动",
    "VS": "对战",
    "Extracted player Auto/PVP priority rules": "提取自玩家自动/PVP 优先规则",
    "Auto Battle AI Predictor": "自动战斗 AI 预测器",
    "APK RULES": "APK 规则",
    "Opening card priority": "开局卡牌优先级",
    "SLOT ATK ORDER:": "位置攻击力顺序：",
    "MAX INVESTMENT PROXY": "满养成模拟",
    "Select Backup": "选择后备角色",
    "Select units to reveal their opening Auto priorities.": "选择角色后即可查看其开局自动战斗优先级。",
    "Opening-state prediction for each selected unit. During Battle, the three-card command hand shows who acts NOW and NEXT, while the sample action log explains card choice, target logic, command position, and the rule that won.": "为每个已选角色预测开局状态。战斗中，三张指令卡会显示当前与下一位行动者；示例行动记录会说明选牌原因、目标逻辑、指令位置及最终生效的规则。",
    "Maximum S00 HP, ATK, DEF, Combat Power, active-skill multipliers, faction data, and configured passive text from the extracted game data.": "采用提取自游戏数据的 S00 满级生命、攻击、防御、战斗力、主动技能倍率、阵营资料及已配置被动说明。",
    "Higher total CP acts first. Four units begin On Field, but each side turn selects a maximum of three primary command cards; passive-triggered skills and pursuits are extra actions. Slot 5 enters from Backup on the next turn after a defeat. The model audits active skills, equipped natural-gift/rank passives, and each unit's UR Ability Sphere, mapping APK events including side-turn, card release, damage, hit, healing, death, Weak, Power Burst, and Backup triggers.": "总战斗力较高的一方先行动。开局有四名场上角色，但每个己方回合最多选择三张主要指令卡；被动触发技能与追击属于额外行动。场上角色阵亡后，第 5 位后备角色会在下一回合上场。模型会检查主动技能、已装备的天赋/升星被动及每名角色的 UR 能力球，并映射 APK 中的己方回合、出牌、伤害、命中、治疗、阵亡、虚弱、力量爆发与后备触发事件。",
    "Formation slots set initial ATK priority: Slot 1 uses Team Max +6%, Slot 2 +4%, Slot 3 +2%, and Slot 4 Team Max. This controls opening action order and highest-initial-ATK passive targeting; later battle buffs or debuffs can change effective ATK order. Active-skill levels use their configured multipliers and entries. Unit attributes follow the APK rule: STR > SKL > SPD > STR, PSY/WIT counter each other, and DST counters all; advantage/disadvantage changes damage by ±20%.": "编队位置决定初始攻击力优先级：位置 1 为队伍最高值 +6%，位置 2 为 +4%，位置 3 为 +2%，位置 4 为队伍最高值。该顺序会影响开局行动及“初始攻击力最高”类被动的目标；战斗中的增益或减益可能改变实际攻击顺序。主动技能按配置的等级倍率与条目计算。属性克制遵循 APK 规则：STR > SKL > SPD > STR，PSY 与 WIT 相互克制，DST 克制全部属性；优势/劣势使伤害变化 ±20%。",
    "The result now identifies partial and unreproducible passives instead of silently ignoring them. Named-status state machines, exact card-hand operations, encrypted runtime tie-breaking, account bonuses, and server-only timing remain approximations.": "结果会标记仅部分实现或无法复现的被动，而不会静默忽略。具名状态的状态机、精确手牌操作、加密运行时的同值判定、账号加成及仅服务器可见的时序仍为近似模拟。",
    "Build both line-ups": "请组建双方阵容",
    "Select five units for My Team and five units for Enemy Team, then press Battle.": "为我方和敌方各选择五名角色，然后点击“开始战斗”。",
    "How this estimate works and what is not exact": "估算方式与尚未精确的部分",
    "Measured inputs": "实测输入",
    "APK-informed rules": "基于 APK 的规则",
    "Modeled behavior": "模拟行为",
    "Not yet exact": "尚未精确",
    "QUICK BATTLE RESULT": "快速战斗结果",
    "VICTORY": "胜利",
    "DEFEAT": "失败",
    "DRAW": "平局",
    "WIN": "胜",
    "LOSE": "负",
    "Statistics": "统计",
    "ALLY": "我方",
    "ENEMY": "敌方",
    "DMG DEALT": "造成伤害",
    "HEALING": "治疗量",
    "DMG TAKEN": "承受伤害",
    "MVP": "MVP",
    "DEAD": "阵亡",
    "First action": "先手方",
    "Average battle turns": "平均战斗回合",
    "My Team survivors": "我方存活数",
    "Enemy survivors": "敌方存活数",
    "View sample battle action log and Auto AI reasons": "查看示例战斗行动记录与自动 AI 原因",
    "Action log": "行动记录",
    "Follow-up Attack": "追击",
    "Passive Trigger": "被动触发",
    "Hit": "命中",
    "Death": "阵亡",
    "Heal": "治疗",
    "Buff": "增益",

    "First-turn offense laboratory": "首回合输出实验室",
    "Your team takes the opening turn and plays exactly three command cards. The enemy team never takes a turn.": "你的队伍先手行动并只打出三张指令卡；敌方队伍不会行动。",
    "OPENING ORDER:": "开局顺序：",
    "Slot 1 has the highest initial ATK priority, followed by Slots 2, 3 and 4. Only the top three available cards are played.": "位置 1 的初始攻击力优先级最高，其后依次为位置 2、3、4；只会打出可用卡牌中优先级最高的三张。",
    "3.00x CP, ATK, DEF and HP for both teams.": "双方队伍的战斗力、攻击、防御与生命均按 3.00 倍模拟。",
    "1 TURN · 3 CARDS": "1 回合 · 3 张卡",
    "Target starting HP": "目标初始生命",
    "Target DEF": "目标防御",
    "Calculate Damage": "计算伤害",
    "Apply skills, passives, Ability Spheres, Backup effects and enabled Max Talents": "应用技能、被动、能力球、后备效果与已启用的满天赋",
    "Build an opening-turn scenario": "建立首回合场景",
    "Select five units on each side, then calculate how much damage the three-card opening can deal.": "双方各选择五名角色，然后计算首回合三张卡能够造成的伤害。",
    "How to use the first-turn analysis": "如何使用首回合分析",
    "Wipe chance": "全灭概率",
    "Damage range": "伤害范围",
    "Target controls": "目标设置",
    "Important limitation": "重要限制",
    "The chance that all four enemy On Field units are defeated before they can act. The enemy Backup is not deployed during this opening turn.": "在敌方行动前击败其四名场上角色的概率。敌方后备角色不会在这个开局回合中上场。",
    "P10, median and P90 expose low-roll, typical and high-roll outcomes instead of relying on one lucky critical sequence. Total damage includes hits absorbed by shields; Enemy HP Remaining shows the health actually left after shields and defensive triggers.": "P10、中位数与 P90 分别展示低点、典型与高点结果，避免只依赖一次幸运暴击。总伤害包含被护盾吸收的命中；“敌方剩余生命”显示护盾与防御触发后实际剩余的生命值。",
    "Starting HP tests wounded targets and HP-threshold effects. DEF scaling lets you compare ordinary and fortified enemy builds.": "初始生命比例可测试受伤目标及生命阈值效果；防御倍率可比较普通与强化后的敌方配置。",
    "Exact hand shuffles, server-only targeting, account bonuses and partially audited status mechanics remain estimates. The action log identifies the modeled command chain.": "精确洗牌、仅服务器可见的目标选择、账号加成及尚未完全校验的状态机制仍为估算；行动记录会显示本次模拟采用的指令链。",
    "DAMAGE RESULT": "伤害结果",
    "Average total damage": "平均总伤害",
    "Median damage": "伤害中位数",
    "Wipe probability": "全灭概率",
    "Enemy HP remaining": "敌方剩余生命",
    "Unit damage contribution": "角色伤害贡献",
    "Opening command cards": "开局指令卡",

    "Three-team line-up": "三队阵容",
    "Create three teams with four main units and one back-up. Drag units between any team slots.": "创建三支队伍，每队四名场上角色与一名后备。可在各队位置间拖放角色。",
    "teams": "支队伍",
    "Main Line-up": "主力阵容",
    "Back-up": "后备",
    "Team CP": "队伍战力",
    "Team strategy & goal": "队伍策略与目标",
    "Explain why this team works, its playstyle, and its goal...": "说明这支队伍的优势、玩法与目标……",
    "Share Team": "分享队伍",
    "Ready to share": "可立即分享",
    "Copy Image": "复制图片",
    "Creating your share image...": "正在生成分享图片……",
    "Generated team share image. Press and hold to save or send.": "已生成队伍分享图片。长按即可保存或发送。",
    "Close team share preview": "关闭队伍分享预览",

    "CCG progression planner": "CCG 成长规划器",
    "Activate or deactivate CCG talent nodes to plan Certificate spending and estimate the Combat Power gained by your main CCG team.": "启用或停用 CCG 天赋节点，规划天赋证书消耗并估算主力 CCG 队伍获得的战力。",
    "CCG ONLY": "仅 CCG",
    "Talent Certificate limit": "天赋证书上限",
    "∞ Unlimited": "∞ 不限",
    "Active nodes": "已启用节点",
    "Total Certificates used": "已使用证书总数",
    "Additional Certificates": "额外使用证书",
    "CP gained from baseline": "相对基准增加的战力",
    "Set current as baseline": "将当前设为基准",
    "Reset to baseline": "重置到基准",
    "20 Talent Certificates ≈ 1 team CP": "20 张天赋证书 ≈ 1 点队伍战力",
    "CCG Talent Tree": "CCG 天赋树",
    "Scroll horizontally →": "横向滚动 →",
    "ADVANCED": "进阶",
    "CORE STATS": "核心属性",
    "Loading APK talent nodes…": "正在载入 APK 天赋节点……",
    "SELECT A NODE": "选择节点",
    "Inspect its cost and effect": "查看消耗与效果",
    "Activate": "启用",
    "Deactivate": "停用",
    "Baseline": "基准",
    "Certificates": "证书",
    "Required path": "前置路径",
    "Baseline nodes count as your existing account progress and start at +0 CP. Only newly activated nodes add to the displayed Certificate cost and estimated CP gain.": "基准节点视为账号现有进度，并从 +0 战斗力开始计算。只有新启用的节点会计入显示的证书消耗与预计战斗力提升。",
    "Top: advanced effects · Bottom: core stats · character-specific third row excluded": "上排：进阶效果 · 下排：核心属性 · 不含角色专属第三排",
    "Stats Boost": "属性提升",
    "Block Chance Boost": "格挡率提升",
    "DEF Boost": "防御提升",
    "Lifesteal Rate Boost": "吸血率提升",
    "HP Boost": "生命提升",
    "PEN Rate Boost": "穿透率提升",
    "Attack Boost": "攻击提升",
    "ATK Boost": "攻击提升",
    "CRIT DEF Boost": "暴击防御提升",
    "Regeneration Rate Boost": "再生率提升",
    "CRIT Rate Boost": "暴击率提升",
    "CRIT Resist Boost": "暴击抗性提升",
    "Restoration Rate Boost": "治疗率提升",
    "CRIT DMG Boost": "暴击伤害提升",
    "Damage Dealt Increase for CCG Characters": "CCG 角色造成伤害提升",
    "Damage Taken Reduction for CCG Characters": "CCG 角色受到伤害降低",
    "In battle, increase CCG Characters' damage dealt by 0.5%": "战斗中，CCG 角色造成的伤害提高 0.5%。",
    "In battle, reduce CCG Characters' damage taken by 0.5%": "战斗中，CCG 角色受到的伤害降低 0.5%。",

    "APK-verified recruitment model": "经 APK 验证的招募模型",
    "Simulates the latest Carnival Recruitment table extracted from the installed game. Results are random and use the exact configured rates.": "模拟从已安装游戏提取的最新嘉年华招募表。结果随机，并采用配置中的准确概率。",
    "APK VERIFIED": "APK 已验证",
    "Banner preset": "卡池预设",
    "Featured character": "精选角色",
    "Carnival Tickets": "嘉年华招募券",
    "Diamonds": "钻石",
    "Payment": "支付方式",
    "Tickets first": "优先招募券",
    "Diamonds first": "优先钻石",
    "Tickets only": "仅招募券",
    "Diamonds only": "仅钻石",
    "Recruit x1": "招募 ×1",
    "Recruit x10": "招募 ×10",
    "Simulate x100": "模拟 ×100",
    "Reset": "重置",
    "Claim 100-draw cumulative reward": "领取 100 抽累计奖励",
    "Set your wallet, then recruit.": "设置资源后开始招募。",
    "APK rule": "APK 规则",
    "Total draws": "总抽数",
    "Tickets left": "剩余招募券",
    "Diamonds left": "剩余钻石",
    "Featured copies": "精选角色数量",
    "Star-Up Crystals": "泛用升星结晶",
    "Refinement Crystals": "泛用精炼结晶",
    "Other SSR": "其他 SSR",
    "Next cumulative reward": "下一次累计奖励",
    "Obtained resources": "已获得资源",
    "Current simulation": "当前模拟",
    "Cumulative rewards": "累计奖励",
    "One per 100 draws": "每 100 抽一次",
    "Complete history": "完整记录",
    "All results": "全部结果",
    "Featured": "精选角色",
    "Crystals": "结晶",
    "Other items": "其他道具",
    "Chest selections": "宝箱选择",
    "Clear history": "清除记录",
    "Statistical analysis": "统计分析",
    "Monte Carlo planning mode": "蒙特卡洛规划模式",
    "Sessions": "模拟场次",
    "Draws per session": "每场抽数",
    "Run analysis": "运行分析",
    "Run an analysis to estimate outcomes for this banner.": "运行分析以估算该卡池的结果。",
    "View APK rate table and verification notes": "查看 APK 概率表与验证说明",
    "FEATURED UNIT": "精选角色",
    "Click anywhere to dismiss": "点击任意位置关闭",
    "Choose one reward": "选择一项奖励",
    "Carnival Selection Chest": "嘉年华自选宝箱",
    "Close selection chest": "关闭自选宝箱",
    "This chest is a choose-one reward according to the APK item configuration.": "根据 APK 道具配置，此宝箱可任选一项奖励。",
    "Changing the banner preset resets results. Featured switching is allowed only while cumulative progress is 0.": "更换卡池预设会重置结果。只有累计进度为 0 时才可切换精选角色。",
    "At 100 draws, claim one separately rolled reward: Haise Sasaki 30.0% · Panacean Star-Up Crystal 24.0% · Panacean Refinement Crystal 16.0% · Carnival Selection Chest - Erosion 30.0%.": "达到 100 抽后可领取一次独立随机奖励：佐佐木琲世 30.0% · 泛用升星结晶 24.0% · 泛用精炼结晶 16.0% · 嘉年华自选宝箱—侵蚀 30.0%。",
    "Recruit to see the latest results.": "进行招募后查看最新结果。",
    "No resources obtained yet.": "尚未获得任何资源。",
    "Reach 100 draws, then manually claim the cumulative reward.": "达到 100 抽后手动领取累计奖励。",
    "No history entries match this filter.": "没有符合当前筛选条件的记录。",
    "Analysis does not consume your simulator wallet or alter pull history. Cumulative rewards are automatically claimed for statistical measurement.": "统计分析不会消耗模拟器资源，也不会修改抽取记录。为便于统计，累计奖励会自动领取。",
    "Normal character results": "普通角色结果",
    "Normal item results": "普通道具结果",
    "Random Potential results resolve to Artifice, Eliminate, Initiate, Potent, Smash, Undermine. The simulator uses an equal sub-roll, supported by the supplied 300-pull sample.": "随机潜能会分解为巧技、歼灭、先发、强力、粉碎、削弱。模拟器采用等概率二次抽取，并由提供的 300 抽样本支持。",
    "Cumulative reward · claim at 100": "累计奖励 · 100 抽领取",
    "Real player validation": "真实玩家数据验证",
    "300 recorded pulls": "300 次已记录抽取",
    "25 choose-one chest options · Carnival Summon Ticket or 600 diamonds per draw.": "自选宝箱共有 25 个可选奖励 · 每抽消耗 1 张嘉年华招募券或 600 钻石。",
    "46 named Potential results: Artifice 5 · Eliminate 10 · Initiate 8 · Potent 6 · Smash 9 · Undermine 8.": "46 个具名潜能结果：巧技 5 · 歼灭 10 · 先发 8 · 强力 6 · 粉碎 9 · 削弱 8。",
    "The observed sample closely matches the configured table. It validates the model but does not redefine the APK rates; normal random variation is expected.": "实测样本与配置表非常接近，可用于验证模型，但不会重新定义 APK 概率；正常的随机波动仍会出现。",
    "All SSR": "全部 SSR",
    "Featured Haise": "精选琲世",
    "Star-Up Crystal": "升星结晶",
    "Refinement Crystal": "精炼结晶",

    "APK-verified Potential rates": "经 APK 验证的潜能概率",
    "Spin with Potential Lucky Coins, track the escalating Rainbow counter, and compare your simulated results with the installed game's configured rates.": "使用潜能幸运币转动转盘，追踪不断提升的彩虹计数，并将模拟结果与游戏配置概率比较。",
    "APK RATES": "APK 概率",
    "Potential Lucky Coin": "潜能幸运币",
    "diamonds each": "钻石/个",
    "Lucky Coins": "幸运币",
    "Buy 1 Coin": "购买 1 枚",
    "Buy 10 Coins": "购买 10 枚",
    "Buy 100 Coins": "购买 100 枚",
    "Spin ×1": "转动 ×1",
    "Spin ×10": "转动 ×10",
    "One daily free spin is ready.": "今日免费次数可用。",
    "Payment order": "支付顺序",
    "Total spins": "总转数",
    "Free spins": "免费次数",
    "Fortune Points": "幸运值",
    "Rainbow obtained": "已获得彩虹潜能",
    "Rainbow counter": "彩虹计数",
    "Next-spin Rainbow rate": "下一转彩虹概率",
    "Spin the wheel to see results.": "转动转盘查看结果。",
    "Simulation results": "模拟结果",
    "Current session by Potential level": "当前模拟按潜能等级统计",
    "Complete spin history": "完整转盘记录",
    "Rainbow": "彩虹",
    "View APK rate and Rainbow pity tables": "查看 APK 概率与彩虹保底表",
    "Published base rates": "公布的基础概率",
    "Rainbow escalation": "彩虹概率提升",
    "Simulation method:": "模拟方法：",
    "JACKPOT": "大奖",
    "RAINBOW POTENTIAL": "彩虹潜能",
    "The Rainbow counter has reset.": "彩虹计数已重置。",
    "The daily free spin is used first, followed by Lucky Coins. Purchase coins above before spinning when your balance is empty.": "会优先使用每日免费次数，之后消耗潜能幸运币。余额不足时，请先在上方购买幸运币再转动。",
    "Random Rainbow Potential": "随机彩虹潜能",
    "Lv.6 Random Potential": "6 级随机潜能",
    "Lv.5 Random Potential": "5 级随机潜能",
    "Lv.4 Random Potential": "4 级随机潜能",
    "Lv.3 Random Potential": "3 级随机潜能",
    "Lv.2 Random Potential": "2 级随机潜能",
    "Starting rate": "初始概率",
    "FORCED": "必出",
    "the dynamic Rainbow check is applied first. When Rainbow does not trigger, the published Lv.2–Lv.6 probabilities are proportionally preserved. The 1,499 counter uses the APK's forced-result weight.": "系统会先进行动态彩虹判定。未触发彩虹时，公布的 2–6 级概率会按比例保持；计数达到 1,499 时采用 APK 中的必出权重。",

    "APK-derived collection planner": "基于 APK 数据的收藏规划器",
    "All included scenes are available for planning. Lock nodes you do not own, or enhance available nodes to compare stat gain, Combat Power, exact Scene Score cost, and CP value per Score.": "所有收录场景均可用于规划。锁定尚未拥有的节点，或强化可用节点，以比较属性提升、战力、准确场景积分消耗及每点积分的战力价值。",
    "? Tutorial": "？教程",
    "Open Scene Simulator tutorial": "打开场景模拟器教程",
    "91 TAB SCENES · APK DATA": "91 个场景 · APK 数据",
    "Scene Score": "场景积分",
    "Rare Scene Score": "稀有场景积分",
    "No Org Scene Score": "无所属场景积分",
    "CCG Scene Score": "CCG 场景积分",
    "Anteiku Scene Score": "安定区场景积分",
    "Aogiri Scene Score": "青桐树场景积分",
    "Team CP gained": "队伍已获得战力",
    "used": "已使用",
    "Current Scene Ranks": "当前场景等级",
    "Scene tabs": "场景分页",
    "Active": "启用",
    "Show all scenes from active tabs": "显示所有已启用分页的场景",
    "Search": "搜索",
    "Search unlock condition or Scene ID": "搜索解锁条件或场景 ID",
    "Highest maximum CP": "最高总战力",
    "Best next CP / Score": "下一阶每积分战力最佳",
    "Highest next CP gain": "下一阶战力提升最高",
    "Best total CP / Score": "总计每积分战力最佳",
    "Scene ID": "场景 ID",
    "Matching units in team": "队伍中适用角色数",
    "Reset enhancements": "重置强化",
    "Undo Reset": "撤销重置",
    "Undo most recent Scene reset": "撤销最近一次场景重置",
    "Reset protection": "重置保护",
    "Reset all Scene enhancements?": "重置所有场景强化？",
    "A backup of your current enhancement levels will be saved before resetting. Locked scenes and other settings will not change.": "重置前会自动备份当前强化等级。已锁定的场景及其他设置不会改变。",
    "Cancel": "取消",
    "Reset all enhancements": "重置所有强化",
    "Reset backup is available": "存在可恢复的重置备份",
    "There is no reset backup to restore": "没有可恢复的重置备份",
    "There is no reset backup to restore.": "没有可恢复的重置备份。",
    "Previous Scene enhancements restored from backup.": "已从备份恢复之前的场景强化。",
    "All Scene enhancements reset to N. A backup is ready if you need to undo.": "所有场景强化已重置为 N；如有需要，可使用备份撤销重置。",
    "All Scene enhancements are already at N. Nothing was changed.": "所有场景强化已经是 N，未进行任何更改。",
    "CP FORMULA": "战力公式",
    "Per matching unit:": "每名适用角色：",
    "Derived from 122 paired in-game stat/CP snapshots with 5.25 CP average error. Team CP multiplies by the matching-unit setting above.": "公式来自 122 组游戏内属性/战力配对样本，平均误差为 5.25 战力；队伍战力会再乘以上方设置的适用角色数。",
    "Scene Box Nodes": "场景节点",
    "TOP 1–5 RECOMMENDED": "推荐前 1–5 名",
    "Highest next CP / Score in active view": "当前视图中下一阶每积分战力最高",
    "Loading Scene Collection data…": "正在载入场景收藏数据……",
    "Accuracy notes and how CP value is ranked": "准确性说明与战力价值排序方式",
    "Unlocking is not enhancement.": "解锁并不等于强化。",
    "Exact costs.": "准确消耗。",
    "CP / Score index.": "战力/积分指标。",
    "Quick introduction": "快速介绍",
    "Welcome to the Scene Simulator": "欢迎使用场景模拟器",
    "Track your plan": "追踪规划",
    "Score used and CP gained": "已用积分与获得战力",
    "Choose your collection": "选择收藏范围",
    "Scene tabs and active factions": "场景分页与启用阵营",
    "Find the best upgrade": "寻找最佳强化",
    "Search, sort, and match your team": "搜索、排序并匹配队伍",
    "Enhance a Scene": "强化场景",
    "Open any Scene box node": "打开任意场景节点",
    "Skip tutorial": "跳过教程",
    "Back": "上一步",
    "Next": "下一步",
    "Finish": "完成",
    "Use ← → to navigate · Esc to close": "使用 ← → 导航 · Esc 关闭",
    "Close Scene enhancement details": "关闭场景强化详情",
    "Enhance": "强化",
    "Undo enhancement": "撤销强化",
    "Lock": "锁定",
    "Unlock": "解锁",
    "LOCKED": "已锁定",
    "AVAILABLE": "可用",
    "MAX": "最高",
    "CP GAINED SO FAR": "目前已获得战力",
    "NEXT": "下一阶",
    "HOW TO UNLOCK": "解锁方式",
    "Locked Scenes": "已锁定场景",
    "Kept at the bottom and excluded from recommendations": "置于列表底部且不参与推荐排名",
    "Return to XIII Files": "返回 XIII Files",
    "Unlimited Scene Score inventory": "无限场景积分库存",
    "Total Scenes at each enhancement rank": "各强化等级的场景总数",
    "Scene filters and comparison settings": "场景筛选与比较设置",
    "Scene collection tabs": "场景收藏分页",
    "Scene collection nodes": "场景收藏节点",
    "All Enabled Scenes": "所有已启用场景",
    "Showing all active tabs": "显示所有已启用分页",
    "LOCK": "锁定",
    "UNLOCK": "解锁",
    "CP gained so far": "目前已获得战力",
    "Total CP gained so far": "目前获得的总战力",
    "HOW TO UNLOCK · SIMULATOR UNLOCKED": "解锁方式 · 模拟器已解锁",
    "HOW TO UNLOCK · PLANNER LOCKED": "解锁方式 · 规划器已锁定",
    "PLANNER LOCKED": "规划器已锁定",
    "SIMULATOR UNLOCKED": "模拟器已解锁",
    "Enhancement complete": "强化完成",
    "Scene Score needed": "所需场景积分",
    "22 Days Since Launch, Chain Campaign at Lv.85.": "开服 22 天，连锁战役达到 85 级。",
    "Any character's ability breakthrough reaches 20 level": "任意角色的能力突破达到 20 级",
    "Carnival-Regional breakthrough 30 layer gets S rating": "嘉年华区域突破第 30 层获得 S 评价",
    "Chain CampaignClearX00 layer": "通关连锁战役第 X00 层",
    "Chain CampaignClearXII00 layer": "通关连锁战役第 XII00 层",
    "Chain CampaignLevel 520": "连锁战役达到 520 级",
    "Clear Abyssal Battlefield 6 floor(s).": "通关深渊战场第 6 层。",
    "Clear Blockade Breakthrough 18 floor(s)": "通关封锁突破第 18 层",
    "Clear Conquest Battle Orochi Abyss Difficulty": "以深渊难度通关征服战：大蛇",
    "Clear story level :re Chapter 2": "通关主线 :re 第 2 章",
    "Complete a total of 500 Urgent Assignments": "累计完成 500 次紧急任务",
    "Endless TrialClear level 200": "通关无尽试炼第 200 层",
    "Have a total of 10 Characters whose Limits have reached Level 9": "累计 10 名角色界限达到 9 级",
    "Have a total of X Limit characters that have reached XII level": "累计 X 名角色界限达到 XII 级",
    "Reach 100% Exploration Progress in Exploration Map IV": "探索地图 IV 的探索进度达到 100%",
    "Reach Master Tier in Real-Time Arena": "实时竞技场达到大师段位",
    "Reach top 10 in the Arena": "竞技场排名进入前 10",
    "The cumulative level of all characters reaches X000 level": "所有角色累计等级达到 X000 级",
    "The world BOSS causes the largest damage of 2 billions": "对世界首领的最高伤害达到 20 亿",
    "ATK × 1.1 · DEF × 1.3 · HP × 0.07. Derived from 122 paired in-game stat/CP snapshots with 5.25 CP average error. Team CP multiplies by the matching-unit setting above.": "攻击 × 1.1 · 防御 × 1.3 · 生命 × 0.07。公式来自 122 组游戏内属性/战力配对样本，平均误差为 5.25 战力；队伍战力会再乘以上方设置的适用角色数。",
    "Learn how to compare upgrades and spend Scene Score where it gives your team the most Combat Power.": "了解如何比较强化方案，并把场景积分用在能为队伍带来最多战力的位置。",
    "These totals update as you enhance Scenes. Each Score currency stays separate, while Team CP gained shows the combined benefit of your current plan.": "强化场景时这些总数会实时更新。各类积分分别统计，“队伍已获得战力”会显示当前规划的综合收益。",
    "Select an in-game Scene tab, deactivate collections you do not use, or enable “Show all scenes” to compare every active tab together.": "选择游戏内的场景分页，停用不需要的收藏，或启用“显示所有场景”来同时比较所有已启用分页。",
    "Sort by maximum CP or CP per Score, search Scene IDs and unlock conditions, then set how many matching units receive the stat bonus.": "按最高战力或每积分战力排序，搜索场景 ID 与解锁条件，并设置可获得属性加成的适用角色数量。",
    "Each card shows its current stat, CP gained, next-upgrade value, and required Score. Top 1–5 badges identify the best next CP per Score in your active view. Use the top-right switch to keep locked nodes together at the bottom.": "每张卡会显示当前属性、已获得战力、下一阶收益及所需积分。前 1–5 名徽章标出当前视图中下一阶每积分战力最佳的场景；使用右上角开关可锁定节点并将其集中到底部。",
    "Every box in the six in-game tabs is available in this simulator, while the original APK unlock requirement remains displayed below it.": "模拟器提供游戏内六个分页的所有场景节点，并在下方保留 APK 中的原始解锁条件。",
    "Each N → LR enhancement uses the quantities and currency IDs stored in CGCollectionEffectLevel. Different currencies remain separate in the modal.": "每次从 N 到 LR 的强化均采用 CGCollectionEffectLevel 中记录的数量与货币 ID；不同积分会在弹窗中分别显示。",
    "This divides the modeled team CP gain by the total number of required Score items. Scene, Rare, No Org, CCG, Anteiku, and Aogiri Scores remain separate currencies in the cost breakdown.": "该指标用模拟的队伍战力提升除以所需积分总数。普通、稀有、无所属、CCG、安定区与青桐树场景积分会在消耗明细中分别计算。",

    "Data reports": "数据报告",
    "Newest first": "最新优先",
    "Open report →": "打开报告 →",
    "How future pages work": "未来页面的组织方式",
    "Primary navigation": "主导航",
    "Breadcrumb": "面包屑导航",
    "APK data extracted": "已提取 APK 数据",
    "At a glance": "概览",
    "What this update contains": "本次更新内容",
    "Fixed timestamps found": "已找到固定时间戳",
    "Confirmed schedule": "已确认日程",
    "1.5th Anniversary timeline": "1.5 周年时间线",
    "New roster data": "新角色数据",
    "Anniversary characters": "周年角色",
    "Legacy Custom Recruitment": "经典自选招募",
    "Pool confirmed": "卡池已确认",
    "Recruitment rules": "招募规则",
    "Fixed sale windows": "固定销售时段",
    "Chain packs and streak packs": "连锁礼包与连续礼包",
    "Other confirmed additions": "其他已确认新增内容",
    "Prepared but not scheduled": "已准备但未排期",
    "Future data indicators": "未来数据迹象",
    "Not live confirmation": "并非上线确认",
    "Future indicator": "未来迹象",
    "Visibility only": "仅可见性",
    "Extraction notes": "提取说明",
    "Technical change summary": "技术变更摘要",
    "Data diff": "数据差异",
    "On this page": "本页目录",
    "Summary": "摘要",
    "Schedule": "日程",
    "Characters": "角色",
    "Legacy pool": "经典卡池",
    "Packs & LR Cells": "礼包与 LR 细胞",
    "Future indicators": "未来迹象",
    "Technical notes": "技术说明",
    "All leak reports": "所有数据报告",
    "No older report": "没有更早的报告",
    "No newer report": "没有更新的报告",
    "Close image viewer": "关闭图片查看器"
    ,"APK Data Reports": "APK 数据报告",
    "Leaks Archive": "数据报告归档",
    "Versioned reports covering extracted characters, events, schedules, assets, and incomplete future systems.": "按数据版本整理的报告，涵盖提取出的角色、活动、日程、资源及尚未完成的未来系统。",
    "1 report": "1 份报告",
    "1.5th Anniversary, Saiko and new event data": "1.5 周年、才子与新活动数据",
    "Confirmed August schedules, three anniversary characters, the 19-unit Legacy pool, chain packs, two LR Cells, and unconfirmed future-system indicators.": "包含已确认的 8 月日程、三名周年角色、19 人经典卡池、连锁礼包、两个 LR 细胞及尚未确认的未来系统迹象。",
    "3 characters": "3 名角色",
    "7 fixed schedules": "7 个固定日程",
    "3 future indicators": "3 个未来迹象",
    "Each data version receives its own permanent page under /leaks/data-v…/. New reports will be added here in newest-first order.": "每个数据版本都会在 /leaks/data-v…/ 下拥有独立永久页面；新报告会按最新优先的顺序添加到这里。",
    "Each data version receives its own permanent page under": "每个数据版本都会在以下路径拥有独立永久页面：",
    ". New reports will be added here in newest-first order.": "。新报告会按最新优先的顺序添加到这里。",
    "July 31, 2026 report": "2026 年 7 月 31 日报告",
    "The 1.5th Anniversary update: Saiko Yonebayashi, two anniversary characters, a 19-unit Legacy pool, seven scheduled pack windows, new LR Cells, and three incomplete future systems.": "1.5 周年更新：米林才子、两名周年角色、19 人经典卡池、七个礼包时段、新 LR 细胞，以及三个尚未完成的未来系统。",
    "UTC+8 schedules": "UTC+8 日程",
    "Main window": "主要活动期",
    "1.5th Anniversary Special and Saiko banner": "1.5 周年特别活动与才子卡池",
    "Saiko, Anniversary Ayato, Anniversary Naki": "才子、周年绫人、周年纳基",
    "Choose three rate-ups; selection changes after 200 pulls": "选择三名概率提升角色；200 抽后可更换",
    "3 systems": "3 个系统",
    "Active Cells, Unlimited Recruitment, Owl visibility": "主动细胞、无限招募、枭可见性",
    "Reading guide:": "阅读说明：",
    "green “confirmed” labels mean a fixed timestamp or explicit configuration exists in the extracted data. Gold “future indicator” labels mean assets or configuration exist, but no fixed live schedule was found.": "绿色“已确认”标签表示提取数据中存在固定时间戳或明确配置；金色“未来迹象”标签表示资源或配置已存在，但尚未找到固定上线日程。",
    "Anniversary Special begins": "周年特别活动开始",
    "Sign-In, Point Shop, Path of Fortune, Special Draw, Advance Quests, time-limited Battle Pass, packs, and top-up rebate data become active.": "签到、积分商店、幸运之路、特别抽奖、进阶任务、限时战令、礼包及充值返利数据开始生效。",
    "Select three rate-up characters from the confirmed 19-unit SSR pool.": "从已确认的 19 名 SSR 卡池中选择三名概率提升角色。",
    "Saiko and Ayato recruitment windows": "才子与绫人招募时段",
    "Saiko guarantees at 200 recruits; Anniversary Ayato guarantees at 300.": "才子 200 抽保底；周年绫人 300 抽保底。",
    "Naki Training Gift": "纳基培养礼",
    "Naki is visible from August 4; the extracted data does not include a separate recruitment schedule.": "纳基从 8 月 4 日起可见；提取数据中没有单独的招募日程。",
    "Main anniversary window closes": "周年主要活动期结束",
    "Schedules remain subject to server-side changes before or during release.": "日程在上线前或期间仍可能由服务器配置调整。",
    "3 entries": "3 条记录",
    "Banner": "卡池",
    "Featured rate": "精选概率",
    "Guarantee": "保底",
    "Visible": "可见时间",
    "Training Gift": "培养礼",
    "Not scheduled": "尚未排期",
    "Balanced support built around Drowsy, self-recovery, CCG PVE stat support, and priority-ally ATK support.": "围绕“困倦”、自我恢复、CCG PVE 属性支援及优先队友攻击支援构建的均衡辅助角色。",
    "A separate anniversary recruitment configuration is present for the full August event window.": "整个 8 月活动期间存在独立的周年招募配置。",
    "Roster visibility begins August 4, with a Training Gift configuration later in the anniversary period.": "角色名册从 8 月 4 日起可见，周年后半段另有培养礼配置。",
    "Saiko skill direction": "才子技能方向",
    "Her active skill applies": "她的主动技能会施加",
    "while dealing damage.": "，同时造成伤害。",
    "Her passive grants": "她的被动会赋予",
    "; after using an active skill she restores 30% of lost HP and gains": "；使用主动技能后恢复已损失生命的 30%，并获得",
    "Her active skill applies Drowsy while dealing damage.": "她的主动技能在造成伤害时施加“困倦”。",
    "Her passive grants Gluttony; after using an active skill she restores 30% of lost HP and gains Sated.": "她的被动赋予“暴食”；使用主动技能后恢复已损失生命的 30%，并获得“饱腹”。",
    "In PVE, allied CCG characters gain +20% basic stats and +15% ATK-related stats.": "在 PVE 中，我方 CCG 角色获得 +20% 基础属性与 +15% 攻击相关属性。",
    "Her kit adds damage based on 12% of the target’s Max HP, capped at 180% of her ATK.": "她的技能组会追加目标最大生命 12% 的伤害，上限为自身攻击力的 180%。",
    "The ally with the highest initial ATK gains +12% ATK and can apply additional Weak stacks.": "初始攻击力最高的队友获得 +12% 攻击，并可额外施加“虚弱”层数。",
    "Choose three characters for rate-up. The chosen set can be changed after 200 pulls.": "选择三名概率提升角色；累计 200 抽后可更换所选组合。",
    "Pack": "礼包",
    "Window (UTC+8)": "时段（UTC+8）",
    "Category": "类别",
    "Chain pack": "连锁礼包",
    "Streak pack": "连续礼包",
    "7 windows": "7 个时段",
    "DEF LR Cell entry.": "防御型 LR 细胞条目。",
    "HP LR Cell entry.": "生命型 LR 细胞条目。",
    "Seaside Carnival Rize received skill-execution fixes around shield/counter links and an active-skill internal flag. No displayed skill text or damage-value change was found.": "海滨嘉年华利世获得了与护盾/反击联动及主动技能内部标记有关的执行修正；未发现显示技能文本或伤害数值变化。",
    "These items have assets, tables, or visibility records, but no complete fixed event schedule in this data version. Treat them as preparation—not a release announcement.": "这些内容已有资源、数据表或可见性记录，但本数据版本中没有完整固定的活动日程。应视为预备内容，而非上线公告。",
    "Active Cells system": "主动细胞系统",
    "Unlimited Recruitment": "无限招募",
    "Active Cells system interface assets": "主动细胞系统界面资源",
    "Unlimited Recruitment interface assets": "无限招募界面资源",
    "Owl of Readiness Yoshimura artwork": "“蓄势之枭”芳村美术资源",
    "RogCellEvent and RogCellEventRate were added with 143 event definitions and 14 rate rows, plus interface artwork. No Activity record or fixed schedule was found.": "新增 RogCellEvent 与 RogCellEventRate，共 143 条活动定义、14 条概率数据及界面美术；未找到 Activity 记录或固定日程。",
    "and": "与",
    "were added with 143 event definitions and 14 rate rows, plus interface artwork. No Activity record or fixed schedule was found.": "已新增，共包含 143 条活动定义、14 条概率数据及界面美术；未找到 Activity 记录或固定日程。",
    "1.5th Anniversary": "1.5 周年",
    "PVE Support": "PVE 辅助",
    "recruits": "抽",
    "+1 unit": "+1 名角色",
    "← No older report": "← 没有更早的报告",
    "No newer report →": "没有更新的报告 →",
    "Recruitment art and configuration are present, but no fixed opening date exists in this extraction.": "招募美术与配置已存在，但本次提取中没有固定开放日期。",
    "Roster display remains set for August 10 at 05:00 UTC+8. This is a strong intended-release indicator, but no explicit banner schedule was found.": "角色名册显示时间仍设为 8 月 10 日 05:00（UTC+8）。这是较强的预定上线迹象，但尚未找到明确卡池日程。",
    "TextAsset tables": "TextAsset 数据表",
    "Two new tables: RogCellEvent and RogCellEventRate.": "新增两个数据表：RogCellEvent 与 RogCellEventRate。",
    "Activity records": "活动记录",
    "New event and sale-window configurations.": "新增活动与销售时段配置。",
    "New unit record 1172.": "新增角色记录 1172。",
    "New and updated skill records.": "新增及更新的技能记录。",
    "English text": "英文文本",
    "New translation keys; 11 existing entries changed.": "新增翻译键；11 条现有内容发生变化。",
    "Assets touched": "涉及资源",
    "July 31 extraction/download set, including character 1172 assets.": "7 月 31 日提取/下载集，包含角色 1172 的资源。",
    "This page summarizes locally extracted APK/resource data and compares it with the previous July 28 snapshot. It is an unofficial community report. Fixed client timestamps are stronger evidence than filenames or unused assets, but any schedule can still be changed through server configuration.": "本页汇总本地提取的 APK/资源数据，并与 7 月 28 日快照比较。这是一份非官方社区报告。客户端固定时间戳比文件名或未使用资源更具参考价值，但任何日程仍可能通过服务器配置更改。",
    "Report navigation": "报告导航",
    "Full-size extracted image": "提取图片原图",
    "Unofficial community research · Data v3-11830": "非官方社区研究 · Data v3-11830"
  };

  const patterns = [
    [/^(\d[\d,]*) entries$/, "$1 条记录"],
    [/^(\d[\d,]*) scenes$/, "$1 个场景"],
    [/^July (\d{1,2}), (\d{4})$/, "$2 年 7 月 $1 日"],
    [/^Aug (\d{1,2}) · (\d{2}:\d{2})$/, "8 月 $1 日 · $2"],
    [/^Aug (\d{1,2})–(\d{1,2})$/, "8 月 $1–$2 日"],
    [/^(\d[\d,]*) recruits$/, "$1 抽"],
    [/^(\d[\d,]*) scenes \| (\d[\d,]*) locked at bottom$/, "$1 个场景 | $2 个已锁定并置于底部"],
    [/^#(\d+) RECOMMENDED$/, "第 $1 名推荐"],
    [/^Top (\d+) next enhancement by Team CP gained per Score in the active view$/, "当前视图中按每积分队伍战力计算的下一阶强化第 $1 名"],
    [/^Lv (\d+)\/(\d+)$/, "等级 $1/$2"],
    [/^(\d+) of (\d+) tabs active · Showing all active tabs$/, "已启用 $1/$2 个分页 · 显示所有已启用分页"],
    [/^(\d[\d,]*) total$/, "共 $1 个"],
    [/^(\d[\d,]*) enhanced scenes?$/, "已强化 $1 个场景"],
    [/^(\d+) of (\d+) tabs active · Viewing (.+)$/, "已启用 $1/$2 个分页 · 正在查看 $3"],
    [/^Step (\d+) of (\d+)$/, "第 $1/$2 步"],
    [/^(\d+) units?$/, "$1 名角色"],
    [/^(\d+) simulations$/, "$1 次模拟"],
    [/^(\d+) failed spins$/, "$1 次未出彩虹"],
    [/^Spent: ([\d,]+) tickets · ([\d,]+) diamonds$/, "已消耗：$1 张招募券 · $2 钻石"],
    [/^Team (\d+)$/, "队伍 $1"],
    [/^Slot (\d+)$/, "位置 $1"],
    [/^On Field (\d+)$/, "场上位置 $1"],
    [/^ON FIELD (\d+)$/, "场上位置 $1"],
    [/^Lv\.(\d+)$/, "$1 级"],
    [/^Turn (\d+)$/, "第 $1 回合"],
    [/^Round (\d+)$/, "第 $1 回合"],
    [/^\+(\d[\d,]*) team CP$/, "+$1 队伍战力"],
    [/^Next: \+(\d[\d,]*) team CP$/, "下一阶：+$1 队伍战力"],
    [/^([\d.]+) CP \/ Score$/, "$1 战力/积分"],
    [/^(\d+) unit$/, "$1 名角色"],
    [/^(\d+) units$/, "$1 名角色"],
    [/^Copy #(\d+)$/, "第 $1 个本体"],
    [/^Pull #(\d+)$/, "第 $1 抽"]
  ];

  const talentStats = {
    "HP": "生命",
    "ATK": "攻击",
    "DEF": "防御",
    "Block Chance": "格挡率",
    "Lifesteal": "吸血率",
    "PEN Rate": "穿透率",
    "CRIT DEF": "暴击防御",
    "Regeneration Rate": "再生率",
    "CRIT Rate": "暴击率",
    "CRIT Resist": "暴击抗性",
    "Restoration Rate": "治疗率",
    "CRIT DMG": "暴击伤害"
  };

  const sceneLabels = {
    "All Characters": "所有角色",
    ":RE": ":RE",
    "Anteiku": "安定区",
    "No Org": "无所属",
    "No Organization": "无所属",
    "Aogiri Tree": "青桐树",
    "CCG": "CCG",
    "CCG Higher Rank Investigator": "CCG 高等搜查官",
    "CCG Lower Rank Investigator": "CCG 低等搜查官"
  };

  function translateSceneUnlock(source) {
    let match;
    if ((match = source.match(/^Accumulate (\d+) (.+) Characters to unlock (Potential|Ultimate Bond) [Ee]ffects$/))) {
      return `累计拥有 ${match[1]} 名${sceneLabels[match[2]] || match[2]}角色，解锁${match[3] === "Potential" ? "潜能" : "终极羁绊"}效果`;
    }
    if ((match = source.match(/^Clear Chain Campaign Depth (\d+)$/))) return `通关连锁战役深度 ${match[1]}`;
    if ((match = source.match(/^Clear Conquest Battle - (.+) with Formidable difficulty$/))) return `以强敌难度通关征服战：${match[1]}`;
    if ((match = source.match(/^Clear Force Challenge - (.+)$/))) return `通关势力挑战：${sceneLabels[match[1]] || match[1]}`;
    if ((match = source.match(/^Clear Force Challenge (.+) - EX$/))) return `通关势力挑战：${sceneLabels[match[1]] || match[1]} EX`;
    if ((match = source.match(/^Cleared Level (\d+) of (?:(STR|SKL|SPD) )?Endless Trial$/))) return `通关${match[2] ? `${match[2]} ` : ""}无尽试炼第 ${match[1]} 层`;
    if ((match = source.match(/^Reach Level (\d+) of (?:(STR|SKL|SPD|Anteiku|Aogiri Tree|CCG|No Organization) )?Endless Trial$/))) return `达到${match[2] ? `${sceneLabels[match[2]] || match[2]} ` : ""}无尽试炼第 ${match[1]} 层`;
    if ((match = source.match(/^Reach Skill Refinement SSS for (.+)$/))) return `${match[1] === "Accumulated 5 Characters" ? "累计 5 名角色" : match[1]}的技能精炼达到 SSS`;
    if ((match = source.match(/^(.+) reached SSS$/))) return `${match[1]}达到 SSS`;
    if ((match = source.match(/^(.+) Skill Refinement to SSS$/))) return `${match[1]}的技能精炼达到 SSS`;
    if ((match = source.match(/^Rate S in Carnival - Region Breakthrough Level (\d+)$/))) return `嘉年华区域突破第 ${match[1]} 层获得 S 评价`;
    if ((match = source.match(/^Reach a total Level of (\d+) for (.+) Characters$/))) return `${sceneLabels[match[2]] || match[2]}角色累计等级达到 ${match[1]}`;
    if ((match = source.match(/^Strong Enemy Assault Area ([ABC]) reaches (\d+) stars$/))) return `强敌来袭区域 ${match[1]} 达到 ${match[2]} 星`;
    if ((match = source.match(/^Twin Battle reaches level (\d+)$/))) return `双生战达到第 ${match[1]} 层`;
    if ((match = source.match(/^Weekly Challenge Best Score reaches ([\d,]+)$/))) return `每周挑战最高分达到 ${match[1]}`;
    if ((match = source.match(/^Total CP reaches (\d+)$/))) return `总战力达到 ${Number(match[1]).toLocaleString("en-US")}`;
    if ((match = source.match(/^Participate in Real-Time Arena for ([\d,]+) times$/))) return `参加实时竞技场 ${match[1]} 次`;
    if ((match = source.match(/^Deal (\d+)M damage (.+)$/))) return `在${match[2] === "in one go in Abyssal Battlefield" ? "深渊战场单次" : "世界首领"}造成 ${match[1]}M 伤害`;
    return null;
  }

  function translate(value, language = currentLanguage()) {
    if (language !== "zh") return value;
    const raw = String(value ?? "");
    const leading = raw.match(/^\s*/)?.[0] || "";
    const trailing = raw.match(/\s*$/)?.[0] || "";
    const source = raw.trim();
    if (!source) return raw;
    if (zh[source]) return `${leading}${zh[source]}${trailing}`;
    const sceneUnlock = translateSceneUnlock(source);
    if (sceneUnlock) return `${leading}${sceneUnlock}${trailing}`;
    const sceneView = source.match(/^(\d+) of (\d+) tabs active · Viewing (.+)$/);
    if (sceneView) return `${leading}已启用 ${sceneView[1]}/${sceneView[2]} 个分页 · 正在查看 ${sceneLabels[sceneView[3]] || sceneView[3]}${trailing}`;
    const enhancementTitle = source.match(/^([A-Z0-9_]+) Enhancement$/);
    if (enhancementTitle) return `${leading}${enhancementTitle[1]} 强化${trailing}`;
    const talentName = source.match(/^(.+ Boost) ([IVX]+)$/);
    if (talentName && zh[talentName[1]]) {
      return `${leading}${zh[talentName[1]]} ${talentName[2]}${trailing}`;
    }
    const damageDealtTalent = source.match(/^(?:DMG )?Dealt Increase\s*(.+)$/);
    if (damageDealtTalent) {
      return `${leading}造成伤害提升 ${damageDealtTalent[1]}${trailing}`;
    }
    const damageTakenTalent = source.match(/^(?:DMG |Damage )Taken Reduction\s*(.+)$/);
    if (damageTakenTalent) {
      return `${leading}受到伤害降低 ${damageTakenTalent[1]}${trailing}`;
    }
    const talentEffect = source.match(/^CCG Character: (.+)\+([\d,%]+)$/);
    if (talentEffect && talentStats[talentEffect[1]]) {
      return `${leading}CCG 角色：${talentStats[talentEffect[1]]}+${talentEffect[2]}${trailing}`;
    }
    const talentMultiEffect = source.match(/^CCG Character: HP\+([\d,]+), ATK\+([\d,]+), DEF\+([\d,]+)$/);
    if (talentMultiEffect) {
      return `${leading}CCG 角色：生命+${talentMultiEffect[1]}，攻击+${talentMultiEffect[2]}，防御+${talentMultiEffect[3]}${trailing}`;
    }
    for (const [pattern, replacement] of patterns) {
      if (pattern.test(source)) return `${leading}${source.replace(pattern, replacement)}${trailing}`;
    }
    return raw;
  }

  function currentLanguage() {
    return localStorage.getItem(STORAGE_KEY) === "zh" ? "zh" : "en";
  }

  function localizeTextNode(node, language) {
    if (!originals.has(node)) originals.set(node, node.nodeValue);
    const source = originals.get(node);
    const next = language === "zh" ? translate(source, "zh") : source;
    if (node.nodeValue !== next) node.nodeValue = next;
  }

  function localizeAttributes(element, language) {
    const names = ["aria-label", "placeholder", "title", "alt", "data-caption"];
    let saved = attributeOriginals.get(element);
    if (!saved) {
      saved = new Map();
      attributeOriginals.set(element, saved);
    }
    names.forEach(name => {
      if (!element.hasAttribute(name)) return;
      if (!saved.has(name)) saved.set(name, element.getAttribute(name));
      const source = saved.get(name);
      const next = language === "zh" ? translate(source, "zh") : source;
      if (element.getAttribute(name) !== next) element.setAttribute(name, next);
    });
  }

  function localize(root = document, language = currentLanguage()) {
    if (!root || applying) return;
    applying = true;
    try {
      const elementRoot = root.nodeType === Node.ELEMENT_NODE ? root : null;
      if (elementRoot) localizeAttributes(elementRoot, language);
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          const parent = node.nodeType === Node.TEXT_NODE ? node.parentElement : node;
          return parent?.closest("script, style, noscript") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
        }
      });
      let node = walker.currentNode;
      while (node) {
        if (node.nodeType === Node.TEXT_NODE) localizeTextNode(node, language);
        else if (node.nodeType === Node.ELEMENT_NODE) localizeAttributes(node, language);
        node = walker.nextNode();
      }
      document.documentElement.lang = language === "zh" ? "zh-CN" : "en";
      document.querySelectorAll(".language-option").forEach(button => {
        const active = button.dataset.language === language;
        button.classList.toggle("active", active);
        button.setAttribute("aria-pressed", String(active));
      });
    } finally {
      applying = false;
    }
  }

  function setLanguage(language, { persist = true, announce = true } = {}) {
    const normalized = language === "zh" ? "zh" : "en";
    if (persist) localStorage.setItem(STORAGE_KEY, normalized);
    localize(document, normalized);
    if (announce) window.dispatchEvent(new CustomEvent("xiii-language-change", { detail: { language: normalized } }));
  }

  function initialize() {
    document.querySelectorAll(".language-option").forEach(button => {
      button.addEventListener("click", () => setLanguage(button.dataset.language));
    });
    localize(document, currentLanguage());
    const observer = new MutationObserver(mutations => {
      if (applying) return;
      const language = currentLanguage();
      mutations.forEach(mutation => {
        if (mutation.type === "characterData") {
          originals.set(mutation.target, mutation.target.nodeValue);
          localizeTextNode(mutation.target, language);
        }
        mutation.addedNodes.forEach(node => localize(node, language));
      });
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  window.XIII_I18N = { currentLanguage, initialize, localize, setLanguage, translate };
  initialize();
})();
