package com.example.game

import kotlin.math.max
import kotlin.random.Random

// Main Story System
data class StoryReward(
    val stones: Long = 0, val cult: Long = 0, val bone: Int = 0, val wit: Int = 0,
    val luck: Int = 0, val karma: Int = 0, val items: List<InvEntry> = emptyList()
)

data class StoryChoice(
    val id: String, val alignment: String, val labelZh: String, val labelEn: String,
    val outcomeZh: String, val outcomeEn: String, val reward: StoryReward
)

data class StoryChapter(
    val id: String, val order: Int, val minRealm: Int,
    val titleZh: String, val titleEn: String, val sceneZh: String, val sceneEn: String,
    val choices: List<StoryChoice>
)

data class StorySubArc(
    val chapterId: String, val titleZh: String, val titleEn: String,
    val promptByPath: Map<String, Pair<String, String>>,
    val choices: List<StoryChoice>
)

data class EndingBonus(val cultPct: Double, val atkPct: Double, val defPct: Double, val hpPct: Double, val karmaFlat: Int, val labelZh: String, val labelEn: String)

data class StoryEnding(
    val id: String, val alignment: String, val titleZh: String, val titleEn: String,
    val sealZh: String, val sealEn: String, val epilogueZh: String, val epilogueEn: String,
    val reward: StoryReward, val codexBonus: EndingBonus
)

object StoryData {
    val CHAPTERS = listOf(
        StoryChapter("ch1_lantern", 1, 0, "第一章 · 残灯入道", "Ch.1 · The Fading Lantern",
            "山门夜雨如墨，一盏青灯摇曳在破庙石案。重伤的散修捂着染血剑匣向你伸出手，门外却传来执法长老急促的御剑呼啸。",
            "Ink-black rain sweeps the mountain gate as a jade lantern flickers. A wounded rogue cultivator clutches a bloodied sword case while patrols whistle overhead.",
            listOf(
                StoryChoice("ch1_r", "righteous", "守信护人，替其隐去行踪", "Conceal the stranger", "你以灵草掩盖血气，骗过巡山执事。散修留下一枚润脉灵丹。", "Masking the scent with herbs, you turn patrols away.", StoryReward(stones = 80, wit = 2, items = listOf(InvEntry("pill_basic", 2)))),
                StoryChoice("ch1_d", "demonic", "夺取剑匣，借雨夜远遁", "Seize sword case & flee", "你趁其虚弱夺走剑匣中的灵石与寒铁，换来第一桶狠辣资粮。", "You take the stones and cold iron from the stranger.", StoryReward(stones = 180, bone = 2, items = listOf(InvEntry("ore_cold_iron", 2)))),
                StoryChoice("ch1_f", "free", "不问是非，借灯自悟剑痕", "Study wall blade marks", "你熄灯静听雨声，从墙上剑痕中参得一缕逍遥气机。", "You snuff the lamp and trace a serene sword intent.", StoryReward(cult = 180, wit = 1, luck = 2))
            )
        ),
        StoryChapter("ch2_tide", 2, 3, "第二章 · 断潮遗碑", "Ch.2 · Broken Tide Stele",
            "东海雾散，半截上古残碑浮出碧波。碑文记载着能洗练根骨的潮汐秘法，但周围灵脉已现裂痕。",
            "East Sea mists part revealing an ancient stele promising a tide-tempered physique, though nearby ley lines crack.",
            listOf(
                StoryChoice("ch2_r", "righteous", "补阵封海，只记残篇心诀", "Mend the seal", "你耗费灵石修补海眼阵纹，天地清气回馈眉心。", "Repairing the seal rewards clear heaven-qi.", StoryReward(cult = 450, wit = 4, karma = 1)),
                StoryChoice("ch2_d", "demonic", "逆引暗潮，强纳碑中煞气", "Absorb the dark tide", "煞气如刀贯通经脉，剧痛之下根骨暴涨。", "Ruinous qi tempers your bones violently.", StoryReward(stones = 320, bone = 5, items = listOf(InvEntry("ore_star_silver", 1)))),
                StoryChoice("ch2_f", "free", "踏浪听潮，随缘摘取灵果", "Ride tide for herbs", "你不争石碑归属，顺潮信拾得数株灵芝。", "You leave the stele and gather spirit mushrooms.", StoryReward(stones = 240, luck = 4, items = listOf(InvEntry("herb_adv", 3))))
            )
        ),
        StoryChapter("ch3_mirror", 3, 6, "第三章 · 问心古镜", "Ch.3 · Mirror of the Dao",
            "百宗大典之前，秘境深处悬起一面青铜古镜，映出守山圣者、执渊魔主与云游白衣。",
            "A bronze mirror floats deep inside showing three reflections: Sage, Abyssal Sovereign, and Wandering Hermit.",
            listOf(
                StoryChoice("ch3_r", "righteous", "向圣者行礼，誓守苍生", "Vow to guard mortals", "镜光化作温润金莲融入识海，灵台清明无垢。", "Golden lotus light infuses your mind.", StoryReward(cult = 1200, wit = 5, items = listOf(InvEntry("pill_realm", 1)))),
                StoryChoice("ch3_d", "demonic", "一剑碎镜，吞尽万般执念", "Shatter the mirror", "青铜碎屑烙入臂骨，灵力暴烈锐不可当。", "Bronze shards brand fierce runes across your arm.", StoryReward(stones = 600, cult = 1500, bone = 6)),
                StoryChoice("ch3_f", "free", "拂袖转身，笑看镜花水月", "Walk past illusion", "古镜自行化作星辉没入你袖中。", "The mirror dissolves into starlight in your sleeve.", StoryReward(wit = 3, luck = 5, items = listOf(InvEntry("ore_star_silver", 2))))
            )
        ),
        StoryChapter("ch4_eclipse", 4, 10, "第四章 · 长夜蚀月", "Ch.4 · Eclipse Over the Spire",
            "天幕骤暗，万年血月凌空。古修禁地与人间城池隔着一道脆弱界壁。",
            "A blood eclipse hangs over the spire. One fragile barrier divides the ancient domain from mortal towns.",
            listOf(
                StoryChoice("ch4_r", "righteous", "引正雷重铸界壁，护佑万家", "Reforge the barrier", "九霄清雷洗尽血色，众生愿力化作功德微光。", "Pure thunder bathes you in soft karma.", StoryReward(cult = 3200, karma = 2, items = listOf(InvEntry("pill_trib", 1)))),
                StoryChoice("ch4_d", "demonic", "截流蚀月魔气，铸无上元躯", "Siphon the eclipse", "黑金月华尽入丹田，众宗长老皆惊惧后退。", "Black-gold moonlight pours into your core.", StoryReward(stones = 1800, bone = 8, items = listOf(InvEntry("ore_flame_gold", 2)))),
                StoryChoice("ch4_f", "free", "借蚀月移星，令两界共存", "Shift stars to coexist", "裂隙化作星河廊桥，既不伤凡尘亦不碍大道。", "The rift turns into a harmless star bridge.", StoryReward(cult = 2800, wit = 6, luck = 6))
            )
        ),
        StoryChapter("ch5_gate", 5, 15, "终章 · 登仙古阙", "Finale · The Ascension Gate",
            "云海尽头，九重玉阙缓缓开启。万古石阶之前，你此生选择凝成道印。",
            "Above the clouds, the Nine-Fold Jade Gate swings open as your past deeds crystallize into a Dao seal.",
            listOf(
                StoryChoice("ch5_r", "righteous", "立天律以佑后世，证太清仙尊", "Inscribe celestial law", "你为红尘留下一卷永不熄灭的灯火道统。", "You leave an undying lantern lineage.", StoryReward(stones = 2500, cult = 8000, karma = 3)),
                StoryChoice("ch5_d", "demonic", "斩断宿命锁链，独尊九幽魔帝", "Sever fate & rule alone", "天雷俯首，你以自身意志书写天地秩序。", "Thunder bows to your lone will.", StoryReward(stones = 4500, bone = 12, items = listOf(InvEntry("ore_void_jade", 1)))),
                StoryChoice("ch5_f", "free", "踏破仙凡界限，笑游太虚", "Step into boundless void", "不坐神位亦不立宗门，只留一缕清风。", "Declining throne and temple, you roam free.", StoryReward(stones = 3000, wit = 8, luck = 10, karma = 2))
            )
        )
    )

    val SUB_ARCS = mapOf(
        "ch1_lantern" to StorySubArc("ch1_lantern", "支脉 · 余烬回声", "Sub-Arc · Echoes of the Ember",
            mapOf("righteous" to ("被救散修送来断裂青竹简。" to "The stranger sends a broken bamboo slip."), "demonic" to ("剑匣竟藏追踪血印，执事逼近。" to "A blood-seal hides inside as patrols close in."), "free" to ("墙上剑痕渗出微光指向石室。" to "Blade marks glow faintly toward a hidden cave.")),
            listOf(StoryChoice("ch1_sub_a", "righteous", "焚毁旧怨，交还信物", "Burn feud & return token", "化解隐忧，获灵石与悟性。", "A feud fades cleanly.", StoryReward(stones = 90, wit = 2)), StoryChoice("ch1_sub_b", "free", "暗拓残篇，参研隐匿术", "Study stealth fragment", "身法飘逸，气运与修为精进。", "Your stride turns lighter.", StoryReward(cult = 220, luck = 2)))
        ),
        "ch2_tide" to StorySubArc("ch2_tide", "支脉 · 海眼回澜", "Sub-Arc · Returning Tide",
            mapOf("righteous" to ("灵鱼衔着贝珠游近礁岸。" to "A spirit fish approaches with a pearl."), "demonic" to ("黑潮聚成精纯水煞直冲脉络。" to "Dark brine condenses into a fierce shard."), "free" to ("浪底漂来古修木舟。" to "An ancient skiff drifts close.")),
            listOf(StoryChoice("ch2_sub_a", "righteous", "放归灵鱼，留珠济世", "Release the fish", "海灵回赠清气，气运与修为双增。", "The sea spirit blesses you.", StoryReward(stones = 150, cult = 520, luck = 2)), StoryChoice("ch2_sub_b", "demonic", "吞炼水煞，淬硬筋骨", "Devour the shard", "体魄骤然凌厉。", "Your frame hardens like iron.", StoryReward(stones = 240, bone = 3)))
        ),
        "ch3_mirror" to StorySubArc("ch3_mirror", "支脉 · 镜后影踪", "Sub-Arc · Shadow Behind the Glass",
            mapOf("righteous" to ("古镜背面浮现前辈遗言。" to "A hidden vow asks you to guard an orphan."), "demonic" to ("碎镜残片映出魔道秘库。" to "Shards reveal a dark vault."), "free" to ("星辉化作残缺罗盘。" to "Starlight cools into a cracked compass.")),
            listOf(StoryChoice("ch3_sub_a", "righteous", "承接遗愿，种下善因", "Accept the vow", "获功德+1与破境丹。", "Earned +1 Karma & Breakthrough Pill.", StoryReward(wit = 3, karma = 1, items = listOf(InvEntry("pill_realm", 1)))), StoryChoice("ch3_sub_b", "demonic", "独探秘库，搜刮灵矿", "Raid the vault", "满载星辰银归来。", "Returned rich with Star Silver.", StoryReward(stones = 750, bone = 3, items = listOf(InvEntry("ore_star_silver", 2)))))
        ),
        "ch4_eclipse" to StorySubArc("ch4_eclipse", "支脉 · 血月余光", "Sub-Arc · Afterglow of the Eclipse",
            mapOf("righteous" to ("凡城长老献上古炉残铁。" to "Town elders offer ancient furnace iron."), "demonic" to ("残魂愿奉高阶锻器秘髓。" to "A remnant offers flame-gold."), "free" to ("廊桥凝出一滴天外露华。" to "Star-dew crystallizes on the sky bridge.")),
            listOf(StoryChoice("ch4_sub_a", "free", "炼露入心，增悟性与气运", "Refine star-dew", "识海如星海般广阔。", "Mind widens like the night sky.", StoryReward(cult = 2600, wit = 4, luck = 3)), StoryChoice("ch4_sub_b", "demonic", "收取赤炎金镇压残魂", "Claim Flame Gold", "锻器底蕴暴增。", "Seized the treasure cleanly.", StoryReward(stones = 1200, items = listOf(InvEntry("ore_flame_gold", 2)))))
        ),
        "ch5_gate" to StorySubArc("ch5_gate", "支脉 · 回望红尘", "Sub-Arc · One Last Glance Below",
            mapOf("righteous" to ("山下故人仰望玉阙。" to "Old friends gaze upward from below."), "demonic" to ("旧日仇敌残魂嘶吼。" to "Defeated foes cry from the void."), "free" to ("风卷青衫忆起旧灯。" to "Wind recalls the first shrine lantern.")),
            listOf(StoryChoice("ch5_sub_a", "righteous", "垂落清音佑后世", "Send a gentle chime", "因果功德再添积累。", "Enduring Karma granted.", StoryReward(cult = 5000, karma = 2)), StoryChoice("ch5_sub_b", "free", "解下旧玉佩落回故乡", "Drop jade pendant", "尘缘轻释，圆满无缺。", "Mortal ties release gently.", StoryReward(wit = 5, luck = 5, karma = 1, items = listOf(InvEntry("ore_void_jade", 1)))))
        )
    )

    val ENDINGS = mapOf(
        "righteous_immortal" to StoryEnding("righteous_immortal", "righteous", "太清证道 · 护世仙尊", "Jade Sovereign · Guardian Immortal", "正", "Pure", "你以仁心贯通天劫，门下灯火绵延三千年。", "Compassion lit a beacon enduring three millennia.", StoryReward(wit = 6, karma = 3), EndingBonus(0.10, 0.0, 0.08, 0.08, 1, "修炼+10% · 防/血+8% · 功德+1", "Cult+10% · DEF/HP+8% · Karma+1")),
        "demonic_sovereign" to StoryEnding("demonic_sovereign", "demonic", "玄渊独尊 · 逆命魔帝", "Abyssal Lord · Fate Breaker", "霸", "Void", "你亲手碾碎旧日枷锁，大道从不由弱者写就。", "You proved the Dao bows only to fearless will.", StoryReward(stones = 3000, bone = 10, karma = 2), EndingBonus(0.05, 0.15, 0.0, 0.05, 1, "攻击+15% · 修炼/血+5% · 功德+1", "ATK+15% · Cult/HP+5% · Karma+1")),
        "free_wanderer" to StoryEnding("free_wanderer", "free", "云游太虚 · 逍遥散仙", "Cloud Drifter · Free Immortal", "遥", "Free", "壶中藏月，袖里携风，东海雾中长笑犹存。", "Moonlight in your flask, laughter in the mist.", StoryReward(luck = 8, karma = 3), EndingBonus(0.14, 0.05, 0.05, 0.0, 1, "修炼+14% · 攻/防+5% · 功德+1", "Cult+14% · ATK/DEF+5% · Karma+1")),
        "grand_dao" to StoryEnding("grand_dao", "balanced", "混元归一 · 无极道祖", "Primordial One · Grand Dao Ancestor", "元", "One", "正不拘泥，魔不失心，逍遥不忘苍生。", "Fusing all three paths into primordial unity.", StoryReward(bone = 6, wit = 6, luck = 6, karma = 5), EndingBonus(0.18, 0.10, 0.10, 0.10, 2, "修炼+18% · 全属性+10% · 功德+2", "Cult+18% · All+10% · Karma+2"))
    )

    fun calcEndingCodexBonus(unlocked: List<String>): EndingBonus {
        var c = 0.0; var a = 0.0; var d = 0.0; var h = 0.0; var k = 0
        unlocked.toSet().forEach { id ->
            ENDINGS[id]?.codexBonus?.let { c += it.cultPct; a += it.atkPct; d += it.defPct; h += it.hpPct; k += it.karmaFlat }
        }
        return EndingBonus(c, a, d, h, k, "", "")
    }

    fun computeEnding(a: StoryAlignment): StoryEnding {
        val mx = maxOf(a.righteous, a.demonic, a.free)
        val mn = minOf(a.righteous, a.demonic, a.free)
        if (a.righteous + a.demonic + a.free >= CHAPTERS.size && mx - mn <= 1) return ENDINGS.getValue("grand_dao")
        if (a.righteous >= a.demonic && a.righteous >= a.free) return ENDINGS.getValue("righteous_immortal")
        if (a.demonic >= a.righteous && a.demonic >= a.free) return ENDINGS.getValue("demonic_sovereign")
        return ENDINGS.getValue("free_wanderer")
    }
}

// Branching Random Encounters
data class EncounterOutcome(
    val logZh: String, val logEn: String,
    val stones: Long = 0, val cult: Long = 0, val hpDelta: Int = 0,
    val bone: Int = 0, val wit: Int = 0, val luck: Int = 0,
    val items: List<InvEntry> = emptyList(), val tone: String = "dao",
    val nextEvent: EncounterEvent? = null
)

data class EncounterChoice(
    val id: String, val labelZh: String, val labelEn: String,
    val hintZh: String, val hintEn: String, val tagZh: String, val tagEn: String,
    val costStones: Long = 0,
    val resolve: (realm: Int, luck: Int, rootId: String) -> EncounterOutcome
)

data class EncounterEvent(
    val id: String, val titleZh: String, val titleEn: String,
    val descZh: String, val descEn: String, val seal: String, val stage: Int = 1,
    val choices: List<EncounterChoice>
)

object EncounterData {
    private val STELE_STAGE2 = EncounterEvent(
        "stele_inner", "碑心残影", "Stele Echo Chamber",
        "一道古修残魂浮现半空：“愿接我一缕心法残意，还是取走丹髓？”", "An ancient echo asks: accept my Dao intent or claim my sealed elixir?",
        "魂", 2, listOf(
            EncounterChoice("accept", "承接道韵残意", "Embrace Dao Intent", "修为暴涨，悟性+1", "Big Cult & Wit+1", "道缘", "Dao") { r, _, _ ->
                EncounterOutcome("古修残魂化作清光没入眉心！修为暴涨，悟性+1。", "The echo dissolves into light: Wit +1!", cult = (140 + r * 85).toLong(), wit = 1, tone = "dao")
            },
            EncounterChoice("elixir", "取走封存丹髓", "Claim Sealed Elixir", "获得破境丹与灵芝", "Breakthrough Pill & herbs", "重宝", "Loot") { r, _, _ ->
                EncounterOutcome("你接过温润玉瓶，内藏破境丹×1、灵芝×2 与灵石。", "Claimed Breakthrough Pill, Lingzhi×2 and stones.", stones = (60 + r * 25).toLong(), items = listOf(InvEntry("pill_realm", 1), InvEntry("herb_adv", 2)), tone = "gold")
            }
        )
    )

    private val STAG_STAGE2 = EncounterEvent(
        "stag_grotto", "灵鹿引路", "Stag's Secret Grotto",
        "获救的白鹿跃入雾径，竟带你来到一处幽谷灵田。", "The healed stag leads you to an untouched spirit valley.",
        "谷", 2, listOf(
            EncounterChoice("harvest", "采摘百年灵药", "Harvest Rare Herbs", "大量灵草与灵芝", "Abundant herbs", "丰收", "Loot") { _, _, _ ->
                EncounterOutcome("采得灵草×5、灵芝×2、仙灵草×1！", "Gathered Herbs×5, Lingzhi×2, Immortal Herb×1!", items = listOf(InvEntry("herb", 5), InvEntry("herb_adv", 2), InvEntry("herb_spirit", 1)), tone = "gold")
            },
            EncounterChoice("commune", "与灵鹿共鸣悟道", "Commune in Silence", "气运+1，修为大涨", "Luck+1 & big Cult", "善缘", "Karma") { r, _, _ ->
                EncounterOutcome("鹿鸣空谷，气运+1，修为大涨！", "Serene chime: Luck +1 & big cultivation!", cult = (110 + r * 55).toLong(), luck = 1, tone = "dao")
            }
        )
    )

    val EVENTS = listOf(
        EncounterEvent("stele", "残破石碑", "Cracked Dao Stele", "你在幽谷发现一座布满苔藓的古碑，隐现大道玄机。", "An ancient moss-covered stele hums with Dao script.", "碑", 1, listOf(
            EncounterChoice("read", "静心参悟", "Meditate on Script", "成功触发二段【碑心残影】", "Unlocks Stage 2", "分支", "Chain") { r, l, _ ->
                if (Random.nextDouble() < 0.65 + l * 0.01) EncounterOutcome("碑文入心，显露古修残魂！", "The stele reveals an ancient echo!", cult = (70 + r * 40).toLong(), tone = "dao", nextEvent = STELE_STAGE2)
                else EncounterOutcome("威压反噬略受轻伤，仍记下几句法门。", "Minor backlash, yet gained insight.", cult = (25 + r * 20).toLong(), hpDelta = -max(12, 20 + r * 6), tone = "danger")
            },
            EncounterChoice("niche", "寻觅石碑暗格", "Search Hidden Niche", "稳妥获灵石与材料", "Safe stones & mat", "稳健", "Safe") { r, _, _ ->
                EncounterOutcome("起获一袋陈年灵石与玄铁精粹。", "Found stones and Refined Iron.", stones = (90 + r * 35).toLong(), items = listOf(InvEntry("stone_up", 1)), tone = "gold")
            }
        )),
        EncounterEvent("stag", "受伤灵鹿", "Wounded Spirit Stag", "一只雪白小鹿蜷缩古树下，似遭妖兽所伤。", "A snow-white stag curls beneath an ancient tree.", "鹿", 1, listOf(
            EncounterChoice("help", "赠药相救", "Treat Its Wounds", "触发二段【灵鹿引路】", "Unlocks Secret Grotto", "分支", "Chain") { _, _, _ ->
                EncounterOutcome("灵鹿轻蹭袖袍，引你踏入雾谷！", "The stag beckons you into a misty path!", luck = 1, tone = "dao", nextEvent = STAG_STAGE2)
            },
            EncounterChoice("ore", "搜寻周边矿石", "Search Nearby Ores", "捡取寒铁矿×3", "Cold Iron×3", "稳健", "Safe") { _, _, _ ->
                EncounterOutcome("在林间拾得寒铁矿×3。", "Gathered Cold Iron Ore×3.", items = listOf(InvEntry("ore_cold_iron", 3)), tone = "success")
            }
        )),
        EncounterEvent("peddler", "云游散商", "Wandering Peddler", "蓑衣老者低声道：“可要看看刚从古冢摸出的物件？”", "A cloaked traveler offers a relic from an ancient tomb.", "商", 1, listOf(
            EncounterChoice("buy", "出资买下 (100石)", "Buy Box (100)", "搏取破境丹与灵矿", "Chance for rare loot", "搏运", "Bet", costStones = 100) { _, l, _ ->
                val r = Random.nextDouble() + l * 0.008
                when {
                    r > 0.72 -> EncounterOutcome("竟是破境丹×1 与灵草×3！血赚！", "Breakthrough Pill and herbs!", stones = -100, items = listOf(InvEntry("pill_realm", 1), InvEntry("herb", 3)), tone = "gold")
                    r > 0.35 -> EncounterOutcome("内含星辰银×2，不亏不赚。", "Star Silver×2 inside.", stones = -100, items = listOf(InvEntry("ore_star_silver", 2)), tone = "success")
                    else -> EncounterOutcome("多是寻常碎石，好在长了见识气运+1。", "Mostly rubble, yet Luck +1.", stones = -60, luck = 1, tone = "danger")
                }
            },
            EncounterChoice("decline", "抱拳婉拒", "Decline Politely", "顺手采摘灵草×2", "Gather Herbs×2", "稳健", "Safe") { _, _, _ ->
                EncounterOutcome("转身离去时在石缝采得灵草×2。", "Spotted two herbs beside the path.", items = listOf(InvEntry("herb", 2)), tone = "success")
            }
        )),
        EncounterEvent("altar", "五行古祭坛", "Five-Element Altar", "圆坛刻满五行阵纹，等待与灵根共鸣。", "Sigils await resonance with your spiritual root.", "坛", 1, listOf(
            EncounterChoice("resonate", "注入灵根气息", "Resonate Root", "天灵/变异灵根收益翻倍", "High roots earn 2x!", "灵根", "Root") { r, _, rootId ->
                val high = rootId.startsWith("single_") || rootId.startsWith("mutant_")
                val dual = rootId.startsWith("dual_")
                val mult = if (high) 2.0 else if (dual) 1.4 else 1.0
                EncounterOutcome(if (high) "绝品灵根引发金色灌顶灵光！" else "灵根引动祭坛阵纹，获修为与灵石。", if (high) "Golden resonance surges!" else "Moderate blessing earned.", cult = ((85 + r * 50) * mult).toLong(), stones = ((70 + r * 25) * mult).toLong(), tone = if (high) "gold" else "dao")
            },
            EncounterChoice("pry", "剥离祭坛灵材", "Collect Materials", "获玄铁精粹与寒铁矿", "Upgrade Stone & Iron", "稳健", "Safe") { _, _, _ ->
                EncounterOutcome("取下几块未失效灵矿。", "Collected intact forging materials.", items = listOf(InvEntry("stone_up", 1), InvEntry("ore_cold_iron", 2)), tone = "success")
            }
        )),
        EncounterEvent("sword", "断剑冢", "Broken Sword Mound", "乱石间插着古剑，仍鸣响清越剑意。", "A rusted blade hums with sharp sword intent.", "剑", 1, listOf(
            EncounterChoice("pull", "强行拔剑", "Draw the Blade", "高风险高回报", "Risky high reward", "险中求", "Risk") { r, l, _ ->
                if (Random.nextDouble() < 0.55 + l * 0.01) EncounterOutcome("镇住剑意，获星辰银×2 与修为！", "Tamed blade intent: Star Silver×2!", cult = (100 + r * 65).toLong(), items = listOf(InvEntry("ore_star_silver", 2)), tone = "gold")
                else EncounterOutcome("剑气割伤衣袖，砺练获得修为。", "Grazed by sword qi, gained cult.", cult = (55 + r * 35).toLong(), hpDelta = -max(15, 24 + r * 7), tone = "danger")
            },
            EncounterChoice("bow", "行礼参拜", "Pay Respects", "稳健获修为与灵石", "Safe Cult & Stones", "道缘", "Dao") { r, _, _ ->
                EncounterOutcome("剑意轻抚眉心，默许取走遗物。", "Claimed a quiet offering.", cult = (50 + r * 30).toLong(), stones = (85 + r * 30).toLong(), tone = "dao")
            }
        ))
    )

    fun pickRandom(): EncounterEvent = EVENTS.random()
}
