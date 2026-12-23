package com.example.game

import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt
import kotlin.random.Random

// Spiritual Roots
data class SpiritualRootMeta(
    val id: String,
    val nameZh: String,
    val nameEn: String,
    val elementZh: String,
    val elementEn: String,
    val tier: String,
    val descZh: String,
    val descEn: String,
    val cultMult: Double,
    val atkPct: Double,
    val defPct: Double,
    val hpPct: Double,
    val btBonus: Double,
    val alchemyBonus: Double,
    val sealChar: String
)

object RootsData {
    const val ROOT_REROLL_KARMA_COST = 2

    val SPIRITUAL_ROOTS = listOf(
        SpiritualRootMeta("mixed_five", "五行杂灵根", "Mixed Five-Element Root", "杂", "Mixed", "common", "五行俱全却驳杂不纯，基础均衡，修炼速度平稳。", "All five elements present in modest balance. Steady progress.", 1.0, 0.02, 0.02, 0.03, 0.0, 0.0, "杂"),
        SpiritualRootMeta("dual_metal_earth", "金土双灵根", "Gold-Earth Dual Root", "金土", "Gold/Earth", "rare", "厚土生锐金，根基稳固，防御与攻伐兼修。", "Earth tempers gold: fortified defense and steady attack.", 1.15, 0.06, 0.08, 0.05, 0.02, 0.0, "厚"),
        SpiritualRootMeta("dual_wood_water", "木水双灵根", "Wood-Water Dual Root", "木水", "Wood/Water", "rare", "水润生木，生生不息，气血与炼丹收益出众。", "Water nourishes wood: high vitality and stronger alchemy.", 1.15, 0.02, 0.04, 0.12, 0.02, 0.15, "生"),
        SpiritualRootMeta("dual_fire_wood", "木火双灵根", "Wood-Fire Dual Root", "木火", "Wood/Fire", "rare", "木生烈焰，焚天煮海，攻势与丹火威力倍增。", "Wood feeds flame: potent offensive fire and pill refining.", 1.18, 0.10, 0.0, 0.04, 0.01, 0.12, "炎"),
        SpiritualRootMeta("single_metal", "庚金天灵根", "Heavenly Metal Root", "金", "Metal", "epic", "锐金无匹，一剑破万法，修炼效率与攻击大幅提升。", "Peerless golden sharpness: surging attack and cultivation speed.", 1.30, 0.16, 0.04, 0.04, 0.04, 0.0, "金"),
        SpiritualRootMeta("single_wood", "乙木天灵根", "Heavenly Wood Root", "木", "Wood", "epic", "万木长青，生机盎然，气血充沛且炼丹契合极佳。", "Eternal vitality: massive HP and master alchemy affinity.", 1.30, 0.04, 0.06, 0.20, 0.05, 0.25, "木"),
        SpiritualRootMeta("single_water", "癸水天灵根", "Heavenly Water Root", "水", "Water", "epic", "上善若水，道韵绵长，修炼速度与破境悟性卓绝。", "Flowing Dao resonance: swift cultivation and smoother breakthroughs.", 1.35, 0.05, 0.10, 0.08, 0.06, 0.05, "水"),
        SpiritualRootMeta("single_fire", "离火天灵根", "Heavenly Fire Root", "火", "Fire", "epic", "纯阳离火，焚邪荡魔，战力与炼丹炉火兼备巅峰。", "Pure Yang flame: fierce damage and refined cauldron mastery.", 1.32, 0.18, 0.02, 0.05, 0.04, 0.20, "火"),
        SpiritualRootMeta("mutant_lightning", "九霄雷灵根", "Mutant Thunder Root", "雷", "Thunder", "mythic", "万中无一的变异灵根，天劫难伤，攻击与修炼双绝。", "Rare mutant root favored by tribulation: immense speed and might.", 1.48, 0.22, 0.08, 0.10, 0.08, 0.10, "雷"),
        SpiritualRootMeta("mutant_chaos", "太初混沌灵根", "Primordial Chaos Root", "混沌", "Chaos", "mythic", "传说中的先天道体，容纳万物，修炼、战力与破境全面逆天。", "Legendary primordial body: transcendent speed, stats, and breakthroughs.", 1.60, 0.24, 0.18, 0.22, 0.10, 0.25, "道")
    )

    fun getRootMeta(root: SpiritualRootState?): SpiritualRootMeta {
        if (root == null) return SPIRITUAL_ROOTS.first()
        return SPIRITUAL_ROOTS.find { it.id == root.id } ?: SPIRITUAL_ROOTS.first()
    }

    fun getRootTierOdds(reincarnations: Int): Map<String, Double> {
        val luckShift = min(0.18, max(0, reincarnations) * 0.03)
        val mythic = min(1.0, 0.05 + luckShift * 0.45)
        val epicEnd = min(1.0, 0.26 + luckShift * 0.8)
        val rareEnd = min(1.0, 0.68 + luckShift * 0.5)
        return mapOf(
            "mythic" to mythic,
            "epic" to max(0.0, epicEnd - mythic),
            "rare" to max(0.0, rareEnd - epicEnd),
            "common" to max(0.0, 1.0 - rareEnd)
        )
    }

    fun rollSpiritualRoot(reincarnations: Int = 0): SpiritualRootState {
        val odds = getRootTierOdds(reincarnations)
        val r = Random.nextDouble()
        val mythic = odds["mythic"] ?: 0.05
        val epic = odds["epic"] ?: 0.21
        val rare = odds["rare"] ?: 0.42
        val tier = when {
            r < mythic -> "mythic"
            r < mythic + epic -> "epic"
            r < mythic + epic + rare -> "rare"
            else -> "common"
        }
        val pool = SPIRITUAL_ROOTS.filter { it.tier == tier }
        val chosen = pool.randomOrNull() ?: SPIRITUAL_ROOTS.first()
        return SpiritualRootState(chosen.id, chosen.tier)
    }

    fun rootTierLabel(lang: Lang, tier: String): String = when (tier) {
        "mythic" -> tr(lang, "变异仙品", "Mythic")
        "epic" -> tr(lang, "天灵极品", "Heavenly")
        "rare" -> tr(lang, "双灵上品", "Dual")
        else -> tr(lang, "杂灵凡品", "Mortal")
    }
}

// Affixes & Reforging
data class AffixMeta(
    val type: String,
    val nameZh: String,
    val nameEn: String,
    val unit: String,
    val minBase: Int,
    val maxBase: Int
)

enum class ReforgeTier { STANDARD, STAR }

object AffixData {
    val AFFIX_POOL = listOf(
        AffixMeta("crit", "暴击率", "Crit Rate", "%", 3, 7),
        AffixMeta("lifesteal", "吸血", "Lifesteal", "%", 3, 6),
        AffixMeta("pierce", "破甲", "Armor Pierce", "%", 4, 9),
        AffixMeta("atkPct", "攻击增幅", "ATK Bonus", "%", 4, 9),
        AffixMeta("defPct", "防御增幅", "DEF Bonus", "%", 4, 9),
        AffixMeta("hpPct", "气血增幅", "HP Bonus", "%", 5, 11),
        AffixMeta("cultEff", "悟道速度", "Cult Speed", "%", 4, 8),
        AffixMeta("luck", "天道气运", "Luck", "", 1, 4)
    )

    fun getReforgeCost(tier: ReforgeTier, lockedCount: Int): Pair<Int, Int> {
        val baseStones = if (tier == ReforgeTier.STAR) 160 else 80
        val ore = if (tier == ReforgeTier.STAR) 1 else 0
        return (baseStones + max(0, lockedCount) * 60) to ore
    }

    private fun pickRarity(tier: ReforgeTier, r: Double): String = if (tier == ReforgeTier.STAR) {
        when {
            r < 0.20 -> "mythic"
            r < 0.58 -> "epic"
            else -> "rare"
        }
    } else {
        when {
            r < 0.08 -> "mythic"
            r < 0.28 -> "epic"
            r < 0.65 -> "rare"
            else -> "common"
        }
    }

    private fun rarityMult(rarity: String): Double = when (rarity) {
        "mythic" -> 2.75
        "epic" -> 2.0
        "rare" -> 1.45
        else -> 1.0
    }

    fun rerollItemAffixes(
        existing: List<ItemAffix>,
        lockedIdx: Int?,
        tier: ReforgeTier,
        count: Int = 2
    ): List<ItemAffix> {
        val result = MutableList<ItemAffix?>(count) { null }
        val used = mutableSetOf<String>()
        if (lockedIdx != null && lockedIdx in 0 until count && lockedIdx < existing.size) {
            val keep = existing[lockedIdx]
            result[lockedIdx] = keep
            used.add(keep.type)
        }
        val available = AFFIX_POOL.filter { it.type !in used }.toMutableList()
        for (i in 0 until count) {
            if (result[i] != null) continue
            val pool = if (available.isNotEmpty()) available else AFFIX_POOL.toMutableList()
            val meta = pool.removeAt(Random.nextInt(pool.size))
            val rarity = pickRarity(tier, Random.nextDouble())
            val base = meta.minBase + Random.nextDouble() * (meta.maxBase - meta.minBase)
            val v = max(1, (base * rarityMult(rarity)).roundToInt())
            result[i] = ItemAffix(meta.type, v, rarity)
        }
        return result.filterNotNull()
    }

    fun formatAffix(affix: ItemAffix, lang: Lang): String {
        val meta = AFFIX_POOL.find { it.type == affix.type }
        val name = meta?.let { if (lang == Lang.EN) it.nameEn else it.nameZh } ?: affix.type
        val unit = meta?.unit ?: ""
        return "$name +${affix.value}$unit"
    }

    fun rarityLabel(rarity: String, lang: Lang): String = when (rarity) {
        "mythic" -> tr(lang, "仙", "Mythic")
        "epic" -> tr(lang, "地", "Earth")
        "rare" -> tr(lang, "玄", "Mystic")
        else -> tr(lang, "凡", "Mortal")
    }
}

// Pet Expeditions
data class ExpeditionRewardDef(val id: String, val min: Int, val max: Int, val chance: Double)
data class ExpeditionRoute(
    val id: String,
    val nameZh: String,
    val nameEn: String,
    val descZh: String,
    val descEn: String,
    val durationMs: Long,
    val minLv: Int,
    val stonesMin: Int,
    val stonesMax: Int,
    val rewards: List<ExpeditionRewardDef>,
    val seal: String
)

object ExpeditionData {
    val ROUTES = listOf(
        ExpeditionRoute("herb_valley", "百草灵谷", "Hundred-Herb Valley", "灵气温和，适合灵宠采集灵草与基础灵丹材料。", "Gentle qi valley rich in medicinal herbs.", 10L * 60 * 1000, 1, 60, 130, listOf(ExpeditionRewardDef("herb", 2, 5, 1.0), ExpeditionRewardDef("stone_up", 1, 2, 0.45)), "草"),
        ExpeditionRoute("iron_mine", "玄铁废矿", "Cold Iron Ruins", "上古矿脉残留，可寻得玄铁与各类炼器珍矿。", "Ancient quarry yielding cold iron and ores.", 25L * 60 * 1000, 2, 150, 280, listOf(ExpeditionRewardDef("ore_cold_iron", 2, 4, 1.0), ExpeditionRewardDef("ore_star_silver", 1, 2, 0.45), ExpeditionRewardDef("stone_up", 1, 2, 0.55)), "矿"),
        ExpeditionRoute("ancient_ruin", "古修遗府", "Ancient Manor", "机缘与风险并存，有机会带回突破丹药与稀有矿石。", "Forgotten manor holding pills and rare ores.", 60L * 60 * 1000, 4, 360, 650, listOf(ExpeditionRewardDef("pill_realm", 1, 1, 0.55), ExpeditionRewardDef("ore_star_silver", 1, 3, 0.70), ExpeditionRewardDef("herb", 3, 7, 0.85)), "遗"),
        ExpeditionRoute("dragon_sanctum", "真龙秘冢", "True Dragon Sanctum", "极品灵宠方能涉足的太古秘境，丰厚灵石与高阶奇珍。", "Primordial sanctum for veteran spirit beasts.", 120L * 60 * 1000, 6, 800, 1500, listOf(ExpeditionRewardDef("pill_realm", 1, 2, 0.75), ExpeditionRewardDef("pill_trib", 1, 1, 0.45), ExpeditionRewardDef("ore_star_silver", 2, 4, 0.90)), "龙")
    )
}

// Auction House
data class AuctionLot(
    val lotId: String,
    val item: Item,
    val qty: Int,
    val originalPrice: Int,
    val bidPrice: Int,
    val discountPct: Int,
    val tagZh: String,
    val tagEn: String
)

object AuctionData {
    const val ROTATE_MS = 15L * 60 * 1000

    fun generateBatch(realm: Int, windowSeed: Long): List<AuctionLot> {
        var s = (windowSeed + 7919L).mod(2147483647L)
        if (s <= 0) s += 2147483646L
        fun nextRand(): Double {
            s = (s * 16807L) % 2147483647L
            return (s - 1).toDouble() / 2147483646.0
        }
        val candidates = GameData.ITEMS.filter { !(realm >= 6 && it.price < 80) }
        val pool = (if (candidates.size >= 4) candidates else GameData.ITEMS).toMutableList()
        val lots = mutableListOf<AuctionLot>()
        for (i in 0 until 4) {
            if (pool.isEmpty()) break
            val item = pool.removeAt((nextRand() * pool.size).toInt().coerceIn(0, pool.lastIndex))
            val isMat = item.effect == "mat" || item.id in listOf("herb", "ore_cold_iron", "ore_star_silver", "stone_up")
            val qty = if (isMat) 2 + (nextRand() * 4).toInt() else 1
            val discountPct = 15 + (nextRand() * 26).toInt()
            val orig = item.price * qty
            val bid = max(20, (orig * (1.0 - discountPct / 100.0)).toInt())
            val isRare = item.effect in listOf("recipe", "blueprint") || item.price >= 500
            lots.add(AuctionLot("${windowSeed}_${item.id}_$i", item, qty, orig, bid, discountPct, if (isRare) "珍品拍件" else "特惠流拍", if (isRare) "Rare Lot" else "Discount"))
        }
        return lots
    }
}
