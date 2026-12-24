package com.example.game

import kotlin.math.floor
import kotlin.math.max
import kotlin.math.min
import kotlin.random.Random

// Artifact Sets & Heavenly Weapons
data class ArtifactSetDef(
    val id: String,
    val nameZh: String,
    val nameEn: String,
    val pieces: List<String>,
    val bonus2Zh: String,
    val bonus2En: String,
    val atkPct: Double = 0.0,
    val defPct: Double = 0.0,
    val hpPct: Double = 0.0,
    val cultPct: Double = 0.0
)

data class HeavenlyWeaponDef(
    val id: String,
    val nameZh: String,
    val nameEn: String,
    val descZh: String,
    val descEn: String,
    val atkBonus: Int,
    val defBonus: Int,
    val hpBonus: Int,
    val cultPct: Double,
    val stoneCost: Int,
    val materials: List<InvEntry>,
    val minArtifactLv: Int
)

object ArtifactSets {
    val SETS = listOf(
        ArtifactSetDef("cold_iron_set", "玄铁守御", "Cold Iron Guard", listOf("sword_cold_iron", "armor_iron"), "防御 +15% · 气血 +10%", "DEF +15% · HP +10%", defPct = 0.15, hpPct = 0.10),
        ArtifactSetDef("star_silver_set", "星辰金辉", "Starlight Dawn", listOf("sword_gold", "armor_star_silver"), "攻击 +12% · 修炼 +8%", "ATK +12% · Cult +8%", atkPct = 0.12, cultPct = 0.08),
        ArtifactSetDef("flame_gold_set", "赤炎焚天", "Flamegold Fury", listOf("sword_flame_gold", "armor_flame_gold"), "攻击 +18% · 防御 +10%", "ATK +18% · DEF +10%", atkPct = 0.18, defPct = 0.10),
        ArtifactSetDef("void_celestial_set", "太虚造化", "Primordial Void", listOf("sword_void_jade", "armor_void_jade", "ring_void"), "全属性 +16% · 修炼 +15%", "All +16% · Cult +15%", atkPct = 0.16, defPct = 0.16, hpPct = 0.16, cultPct = 0.15)
    )

    val HEAVENLY_WEAPONS = listOf(
        HeavenlyWeaponDef("heaven_qingping", "青萍灵剑", "Qingping Spirit Blade", "剑气清冽通明，永久提升攻击与修炼效率。", "Clear jade sword intent raising ATK & cultivation.", 120, 30, 120, 0.08, 1800, listOf(InvEntry("ore_star_silver", 3), InvEntry("ore_cold_iron", 4)), 2),
        HeavenlyWeaponDef("heaven_chixiao", "赤霄天戟", "Chixiao Heaven Halberd", "融汇地火赤炎，大幅拔高攻击与护体防力。", "Forged in earthfire to surge offense & defense.", 260, 110, 280, 0.12, 4200, listOf(InvEntry("ore_flame_gold", 4), InvEntry("stone_high", 3)), 3),
        HeavenlyWeaponDef("heaven_chaos_bell", "混沌造化钟", "Primordial Creation Bell", "上古天兵绝唱，镇压万邪并显著增幅全属性。", "Legendary relic amplifying all stats.", 420, 260, 650, 0.20, 9600, listOf(InvEntry("ore_void_jade", 3), InvEntry("ore_flame_gold", 3)), 5)
    )

    fun equippedIds(eq: EquippedSlots): Set<String> = listOfNotNull(eq.weapon, eq.armor, eq.ring, eq.accessory).toSet()

    fun activeSetBonus(eq: EquippedSlots): Map<String, Double> {
        val ids = equippedIds(eq)
        var atk = 0.0; var def = 0.0; var hp = 0.0; var cult = 0.0
        for (s in SETS) {
            if (s.pieces.count { it in ids } >= 2) {
                atk += s.atkPct; def += s.defPct; hp += s.hpPct; cult += s.cultPct
            }
        }
        return mapOf("atk" to atk, "def" to def, "hp" to hp, "cult" to cult)
    }

    fun heavenlyTotals(ids: List<String>): Triple<Int, Int, Int> {
        var atk = 0; var def = 0; var hp = 0
        val set = ids.toSet()
        for (w in HEAVENLY_WEAPONS) {
            if (w.id in set) { atk += w.atkBonus; def += w.defBonus; hp += w.hpBonus }
        }
        return Triple(atk, def, hp)
    }

    fun heavenlyCultPct(ids: List<String>): Double =
        HEAVENLY_WEAPONS.filter { it.id in ids }.sumOf { it.cultPct }
}

// Furnace Progression & Pill Mutations
data class FurnaceTier(
    val lv: Int,
    val nameZh: String,
    val nameEn: String,
    val descZh: String,
    val descEn: String,
    val qualityBonus: Double,
    val mutationChance: Double,
    val herbSaveChance: Double,
    val stoneCost: Int,
    val oreCost: InvEntry? = null
)

data class MutationResult(
    val mutated: Boolean,
    val bonusItemId: String? = null,
    val labelZh: String? = null,
    val labelEn: String? = null
)

object FurnaceSystem {
    val TIERS = listOf(
        FurnaceTier(0, "粗陶药釜", "Clay Cauldron", "凡间陶釜，火候微弱。", "Humble clay vessel with unsteady flame.", 0.0, 0.04, 0.0, 0),
        FurnaceTier(1, "青铜丹炉", "Bronze Furnace", "铭刻聚火纹，成丹更稳，微增异变率。", "Etched with ember runes for steadier brews.", 0.08, 0.09, 0.08, 300, InvEntry("ore_cold_iron", 3)),
        FurnaceTier(2, "紫金八卦炉", "Eight-Trigram Furnace", "八卦引灵，偶能凝结悟道异变灵丹。", "Channeling trigrams sparks rare mutations.", 0.16, 0.15, 0.15, 950, InvEntry("ore_star_silver", 3)),
        FurnaceTier(3, "赤霄星火炉", "Starfire Kiln", "地火合星辉，大幅节省灵草并催生仙丹异变。", "Fuses starlight and earthfire.", 0.25, 0.22, 0.22, 2600, InvEntry("ore_flame_gold", 3)),
        FurnaceTier(4, "混沌造化鼎", "Primordial Creation Tripod", "传说神鼎，丹成常伴紫霞天劫异变。", "Legendary tripod awakening celestial mutations.", 0.35, 0.30, 0.30, 6500, InvEntry("ore_void_jade", 2))
    )

    fun getTier(lv: Int): FurnaceTier = TIERS[lv.coerceIn(0, TIERS.lastIndex)]
    fun getNextTier(lv: Int): FurnaceTier? = TIERS.getOrNull(lv + 1)

    private val POOL = listOf(
        Triple("pill_adv", 40, "灵韵凝萃·培元异变" to "Qi-Dense Mutation"),
        Triple("pill_enlight", 25, "紫气东来·悟道异变" to "Enlightenment Mutation"),
        Triple("pill_realm", 20, "丹纹生霞·破境异变" to "Breakthrough Mutation"),
        Triple("pill_fortune", 15, "瑞云衔丹·天运异变" to "Celestial Luck Mutation")
    )

    fun rollMutation(furnaceLv: Int, luck: Int, alchemyLv: Int): MutationResult {
        val tier = getTier(furnaceLv)
        val chance = min(0.50, tier.mutationChance + luck * 0.002 + max(0, alchemyLv - 1) * 0.01)
        if (Random.nextDouble() >= chance) return MutationResult(false)
        val total = POOL.sumOf { it.second }
        var pick = Random.nextInt(total)
        val chosen = POOL.firstOrNull { pick -= it.second; pick < 0 } ?: POOL.first()
        return MutationResult(true, chosen.first, chosen.third.first, chosen.third.second)
    }
}

// Companion Bonds & Dual Cultivation
data class BondTier(val id: String, val labelZh: String, val labelEn: String, val minFavor: Int, val cultMult: Double)
data class CompanionGiftOption(val id: String, val labelZh: String, val labelEn: String, val likedBy: List<String>, val baseFavor: Int, val likedFavor: Int, val stoneCost: Int? = null)
data class DualCultEvent(val titleZh: String, val titleEn: String, val narrativeZh: String, val narrativeEn: String, val cultGain: Int, val stoneGain: Int, val favorGain: Int, val luckGain: Int, val witGain: Int)

object CompanionSystem {
    const val DUAL_CULT_MIN_FAVOR = 25
    const val DUAL_CULT_ENERGY_COST = 15
    const val DUAL_CULT_COOLDOWN = 4

    val BOND_TIERS = listOf(
        BondTier("acquaintance", "初识", "Acquaintance", 0, 1.0),
        BondTier("ally", "知交", "Confidant", 30, 1.2),
        BondTier("sworn", "生死", "Sworn", 60, 1.45),
        BondTier("soulmate", "道侣", "Dao Partner", 90, 1.75)
    )

    val GIFTS = listOf(
        CompanionGiftOption("stones_80", "灵石锦囊 (80石)", "Spirit Pouch (80)", listOf("ziling", "feiyu"), 6, 12, stoneCost = 80),
        CompanionGiftOption("herb", "灵草", "Spirit Herb", listOf("yaoyi", "feiyu"), 5, 11),
        CompanionGiftOption("pill_basic", "聚气丹", "Qi Pill", listOf("yaoyi", "hanli"), 6, 14),
        CompanionGiftOption("herb_adv", "灵芝", "Spirit Lingzhi", listOf("yaoyi", "feiyu"), 8, 16),
        CompanionGiftOption("pill_adv", "培元丹", "Foundation Pill", listOf("hanli", "yaoyi"), 10, 20),
        CompanionGiftOption("ore_cold_iron", "寒铁矿", "Cold Iron", listOf("feiyu", "ziling"), 7, 15),
        CompanionGiftOption("stone_up", "玄铁精粹", "Refined Iron", listOf("feiyu", "ziling"), 9, 18),
        CompanionGiftOption("ore_star_silver", "星辰银", "Star Silver", listOf("ziling", "feiyu"), 12, 24)
    )

    fun getBondTier(favor: Int): BondTier = BOND_TIERS.lastOrNull { favor >= it.minFavor } ?: BOND_TIERS.first()
    fun calcGiftFavor(compId: String, giftId: String): Pair<Int, Boolean> {
        val g = GIFTS.find { it.id == giftId } ?: return 6 to false
        val liked = compId in g.likedBy
        return (if (liked) g.likedFavor else g.baseFavor) to liked
    }

    fun generateDualCult(compId: String, favor: Int, realm: Int): DualCultEvent {
        val tier = getBondTier(favor)
        val roll = Random.nextDouble()
        val baseCult = floor((140 + realm * 55) * tier.cultMult * (0.9 + roll * 0.25)).toInt()
        val baseStone = floor((45 + realm * 25) * tier.cultMult).toInt()
        return when (compId) {
            "feiyu" -> DualCultEvent("双剑合璧 · 晨露演锋", "Twin Blades · Dawn Sparring", "山风掠过竹林，你与沈砺锋气息交融，以剑意互相砥砺，经脉如溪水归海般贯通。", "Bamboo whispers in the dawn wind as your blade intent locks with Shen Lifeng's.", baseCult, (baseStone * 0.7).toInt(), 6 + if (roll > 0.65) 3 else 0, 0, if (roll > 0.6) 2 else 1)
            "yaoyi" -> DualCultEvent("清音共鸣 · 冰心引灵", "Jade Resonance · Twin Breathing", "琴音徐徐，洛清徽以清商心法引你入定，丹田灵雾如雪莲绽放。", "Guided by Luo Qinghui's zither melody, your spirit senses bloom like snow lotuses.", (baseCult * 1.12).toInt(), (baseStone * 0.5).toInt(), 7 + if (roll > 0.6) 3 else 0, if (roll > 0.75) 1 else 0, 1)
            "hanli" -> DualCultEvent("静室参丹 · 吐纳同契", "Quiet Study · Shared Circulation", "你与顾守拙布下隔音小阵，轮流护法吐纳，青木灵韵回旋三周。", "Behind a hushed ward, you and Gu Shouzhuo circulate pure verdant qi three cycles.", (baseCult * 1.05).toInt(), baseStone, 6, if (roll > 0.55) 2 else 1, 1)
            else -> DualCultEvent("星海同灯 · 灵犀共修", "Starlight Lantern · Dual Cultivation", "楼台夜色微凉，萧绾星燃起安神沉香，灵气在彼此掌心流转。", "By lantern light, Xiao Wanxing lights incense as qi loops from palm to palm.", (baseCult * 1.08).toInt(), (baseStone * 1.25).toInt(), 8, if (roll > 0.65) 1 else 0, if (roll > 0.7) 2 else 1)
        }
    }
}

// Offline Gains & Stats Calculator
data class OfflineGainsResult(val elapsedMs: Long, val cappedMs: Long, val cult: Long, val stones: Long, val herbs: Int)

object StatsCalc {
    private val EVOLVED_PETS = mapOf(
        "nine_tail" to PetType("nine_tail", "九尾灵狐", "闪避+25%", "dodge", 0.25, 0, "狐"),
        "tian_gui" to PetType("tian_gui", "天龟", "防御+40%", "defPct", 0.40, 0, "龟"),
        "celestial" to PetType("celestial", "天鹤", "灵力恢复+30%", "spRegen", 0.30, 0, "鹤"),
        "true_dragon" to PetType("true_dragon", "真龙", "攻击+35%", "atkPct", 0.35, 0, "龙"),
        "celestial_qilin" to PetType("celestial_qilin", "天麒", "全属性+12%", "all", 0.12, 0, "麒"),
        "red_phoenix" to PetType("red_phoenix", "火凤", "火系伤害+50%", "fireDmgPet", 0.50, 0, "凤")
    )

    fun resolvePetMeta(petId: String?): PetType? {
        if (petId == null) return null
        return GameData.PET_TYPES.find { it.id == petId } ?: EVOLVED_PETS[petId]
    }

    fun isEvolvedPet(petId: String): Boolean = petId in EVOLVED_PETS

    fun getActiveSynergies(activeFormations: List<String>): List<FormationSynergy> =
        GameData.FORMATION_SYNERGIES.filter { it.requires.first in activeFormations && it.requires.second in activeFormations }

    fun getSectTechBonus(s: GameState): SectTechnique? = s.activeSectTech?.let { id -> GameData.SECT_TECHNIQUES.find { it.id == id } }

    fun getFormationBonus(s: GameState): Map<String, Double> {
        val m = mutableMapOf<String, Double>()
        val st = getSectTechBonus(s)
        val formMult = if (st?.effect == "form") 1.0 + st.valAmount else 1.0
        for (fid in s.activeFormations) {
            GameData.FORMATIONS.find { it.id == fid }?.let { f ->
                m[f.effect] = (m[f.effect] ?: 0.0) + f.valAmount * formMult
            }
        }
        for (syn in getActiveSynergies(s.activeFormations)) {
            syn.effects.forEach { (k, v) -> m[k] = (m[k] ?: 0.0) + v * formMult }
        }
        return m
    }

    fun getPetBonus(s: GameState): Map<String, Double> {
        val pt = resolvePetMeta(s.activePet) ?: return emptyMap()
        val lv = s.pets.find { it.id == s.activePet }?.lv ?: 1
        val st = getSectTechBonus(s)
        val petTechMult = if (st?.effect == "pet") 1.0 + st.valAmount else 1.0
        val lvMult = (1.0 + (lv - 1) * 0.12) * petTechMult
        return mapOf(pt.bonus to pt.valAmount * lvMult)
    }

    fun getDaoHeartBonus(s: GameState): DaoHeart? = s.daoHeart?.let { id -> GameData.DAO_HEART.find { it.id == id } }

    fun getEnchantTotals(s: GameState): Triple<Int, Int, Int> {
        val eq = ArtifactSets.equippedIds(s.equipped)
        var atk = 0; var def = 0; var hp = 0
        s.enchantSlots.forEach { (id, e) ->
            if (id in eq) when (e.type) {
                "攻击" -> atk += e.bonus
                "防御" -> def += e.bonus
                "生命" -> hp += e.bonus
            }
        }
        return Triple(atk, def, hp)
    }

    fun getTribWeaponTotals(s: GameState): Quad {
        var atk = 0; var def = 0; var hp = 0; var bt = 0.0; var cnt = 0
        GameData.TRIBULATION_WEAPONS.forEach { tw ->
            if (s.tribulationWeapons[tw.id] == true) {
                atk += tw.atk; def += tw.def; hp += tw.hp; bt += 0.03; cnt++
            }
        }
        return Quad(atk, def, hp, bt, cnt)
    }

    data class Quad(val atk: Int, val def: Int, val hp: Int, val btBonus: Double, val count: Int)

    fun karmaCultMult(s: GameState) = 1.0 + (s.karmaPerks["karma_cult"] ?: 0) * 0.25
    fun karmaStatMult(s: GameState) = 1.0 + (s.karmaPerks["karma_stats"] ?: 0) * 0.15
    fun karmaStoneMult(s: GameState) = 1.0 + (s.karmaPerks["karma_stones"] ?: 0) * 0.20
    fun karmaBtBonus(s: GameState) = (s.karmaPerks["karma_bt"] ?: 0) * 0.03

    fun getAffixTotals(s: GameState): Map<String, Double> {
        val m = mutableMapOf<String, Double>()
        ArtifactSets.equippedIds(s.equipped).forEach { id ->
            s.itemAffixes[id]?.forEach { a -> m[a.type] = (m[a.type] ?: 0.0) + a.value }
        }
        return m
    }

    fun calcLuck(s: GameState): Int {
        val fb = getFormationBonus(s)
        val ax = getAffixTotals(s)
        var b = s.luck + (fb["luck"] ?: 0.0) + (ax["luck"] ?: 0.0)
        if (s.activeCompanion == "hanli") b += 3
        return floor(b).toInt()
    }

    fun calcMaxHp(s: GameState): Int {
        val fb = getFormationBonus(s); val pb = getPetBonus(s); val (_, _, eHp) = getEnchantTotals(s)
        val dh = getDaoHeartBonus(s); val tw = getTribWeaponTotals(s); val (_, _, hwHp) = ArtifactSets.heavenlyTotals(s.heavenlyWeapons)
        val root = RootsData.getRootMeta(s.spiritualRoot); val ax = getAffixTotals(s)
        val codex = StoryData.calcEndingCodexBonus(s.unlockedEndings)
        val sb = ArtifactSets.activeSetBonus(s.equipped)
        val r = GameData.REALMS.getOrElse(s.realm) { GameData.REALMS.first() }
        val hmHp = s.heartMethods.filter { it.bonus == "hp" }.sumOf { it.valAmount }.toInt()
        var base = (80 + s.bone * 8 + r.hp + s.eqHp + s.spiritHpBonus + eHp + tw.hp + hwHp + hmHp + (dh?.hpBonus ?: 0)).toDouble()
        fb["hp"]?.let { base *= 1 + it }
        fb["all"]?.let { base *= 1 + it }
        pb["all"]?.let { base *= 1 + it }
        if (root.hpPct > 0) base *= 1 + root.hpPct
        if (codex.hpPct > 0) base *= 1 + codex.hpPct
        (sb["hp"] ?: 0.0).takeIf { it > 0 }?.let { base *= 1 + it }
        (ax["hpPct"] ?: 0.0).takeIf { it > 0 }?.let { base *= 1 + it / 100.0 }
        base *= karmaStatMult(s)
        return floor(base).toInt()
    }

    fun calcMaxSp(s: GameState): Int {
        val r = GameData.REALMS.getOrElse(s.realm) { GameData.REALMS.first() }
        return 30 + s.bone * 4 + r.sp
    }

    fun calcAtk(s: GameState): Int {
        val fb = getFormationBonus(s); val pb = getPetBonus(s); val (eAtk, _, _) = getEnchantTotals(s)
        val dh = getDaoHeartBonus(s); val st = getSectTechBonus(s); val tw = getTribWeaponTotals(s)
        val (hwAtk, _, _) = ArtifactSets.heavenlyTotals(s.heavenlyWeapons)
        val root = RootsData.getRootMeta(s.spiritualRoot); val ax = getAffixTotals(s)
        val codex = StoryData.calcEndingCodexBonus(s.unlockedEndings)
        val sb = ArtifactSets.activeSetBonus(s.equipped)
        val r = GameData.REALMS.getOrElse(s.realm) { GameData.REALMS.first() }
        var base = 5.0 + s.bone * 1.5 + r.atk + s.eqAtk + tw.atk + hwAtk + (dh?.atkBonus ?: 0)
        fb["atkPct"]?.let { base *= 1 + it }
        fb["all"]?.let { base *= 1 + it }
        pb["atkPct"]?.let { base *= 1 + it }
        pb["all"]?.let { base *= 1 + it }
        if (st?.effect == "atk") base *= 1 + st.valAmount
        if (root.atkPct > 0) base *= 1 + root.atkPct
        if (codex.atkPct > 0) base *= 1 + codex.atkPct
        (sb["atk"] ?: 0.0).takeIf { it > 0 }?.let { base *= 1 + it }
        (ax["atkPct"] ?: 0.0).takeIf { it > 0 }?.let { base *= 1 + it / 100.0 }
        if (s.activeCompanion == "feiyu") base *= 1.03
        base *= karmaStatMult(s)
        return floor(base + eAtk).toInt()
    }

    fun calcDef(s: GameState): Int {
        val fb = getFormationBonus(s); val pb = getPetBonus(s); val (_, eDef, _) = getEnchantTotals(s)
        val dh = getDaoHeartBonus(s); val tw = getTribWeaponTotals(s)
        val (_, hwDef, _) = ArtifactSets.heavenlyTotals(s.heavenlyWeapons)
        val root = RootsData.getRootMeta(s.spiritualRoot); val ax = getAffixTotals(s)
        val codex = StoryData.calcEndingCodexBonus(s.unlockedEndings)
        val sb = ArtifactSets.activeSetBonus(s.equipped)
        val r = GameData.REALMS.getOrElse(s.realm) { GameData.REALMS.first() }
        val hmDef = s.heartMethods.filter { it.bonus == "def" }.sumOf { it.valAmount }
        var base = 3.0 + s.bone * 1.0 + r.def + s.eqDef + tw.def + hwDef + hmDef + (dh?.defBonus ?: 0)
        fb["defPct"]?.let { base *= 1 + it }
        fb["all"]?.let { base *= 1 + it }
        pb["defPct"]?.let { base *= 1 + it }
        pb["all"]?.let { base *= 1 + it }
        if (root.defPct > 0) base *= 1 + root.defPct
        if (codex.defPct > 0) base *= 1 + codex.defPct
        (sb["def"] ?: 0.0).takeIf { it > 0 }?.let { base *= 1 + it }
        (ax["defPct"] ?: 0.0).takeIf { it > 0 }?.let { base *= 1 + it / 100.0 }
        if (s.activeCompanion == "feiyu") base *= 1.05
        base *= karmaStatMult(s)
        return floor(base + eDef).toInt()
    }

    fun calcEff(s: GameState): Double {
        val fb = getFormationBonus(s); val dh = getDaoHeartBonus(s)
        val root = RootsData.getRootMeta(s.spiritualRoot); val ax = getAffixTotals(s)
        val codex = StoryData.calcEndingCodexBonus(s.unlockedEndings)
        val sb = ArtifactSets.activeSetBonus(s.equipped)
        val hwCult = ArtifactSets.heavenlyCultPct(s.heavenlyWeapons)
        val hmCult = s.heartMethods.filter { it.bonus == "cultEff" }.sumOf { it.valAmount }
        return (1.0 + s.wit * 0.06 + s.eqEff + hmCult + (fb["cultEff"] ?: 0.0) + (dh?.cultBonus ?: 0.0) + (ax["cultEff"] ?: 0.0) / 100.0 + codex.cultPct + (sb["cult"] ?: 0.0) + hwCult) * karmaCultMult(s) * root.cultMult
    }

    fun calcAlchemyRate(s: GameState): Double {
        val furnace = FurnaceSystem.getTier(s.furnaceLv)
        val fb = getFormationBonus(s)
        val st = getSectTechBonus(s)
        val rootAlch = RootsData.getRootMeta(s.spiritualRoot).alchemyBonus
        return 0.70 + s.wit * 0.01 + furnace.qualityBonus * 0.5 +
            (if (s.sect == "dan") 0.2 else 0.0) +
            (fb["alchemy"] ?: 0.0) +
            rootAlch +
            (if (st?.effect == "alchemy") st.valAmount else 0.0)
    }

    fun scoreGearItem(id: String?, effType: String, equipLv: Map<String, Int>): Double {
        if (id == null) return -1.0
        val def = GameData.ITEM_MAP[id] ?: return -1.0
        if (def.effect != effType) return -1.0
        val mult = if (effType == "eff") 1.0 + (equipLv[id] ?: 0) * 0.2 else 1.0 + (equipLv[id] ?: 0) * 0.3
        return if (effType == "eff") def.valAmount * mult else floor(def.valAmount * mult)
    }

    fun computeEquipBonuses(eq: EquippedSlots, equipLv: Map<String, Int>): Triple<Int, Int, Pair<Int, Double>> {
        var atk = 0; var def = 0; var hp = 0; var eff = 0.0
        eq.weapon?.let { id -> GameData.ITEM_MAP[id]?.let { atk = floor(it.valAmount * (1 + (equipLv[id] ?: 0) * 0.3)).toInt() } }
        eq.armor?.let { id -> GameData.ITEM_MAP[id]?.let { def = floor(it.valAmount * (1 + (equipLv[id] ?: 0) * 0.3)).toInt() } }
        eq.accessory?.let { id -> GameData.ITEM_MAP[id]?.let { hp = floor(it.valAmount * (1 + (equipLv[id] ?: 0) * 0.3)).toInt() } }
        eq.ring?.let { id -> GameData.ITEM_MAP[id]?.let { eff = it.valAmount * (1 + (equipLv[id] ?: 0) * 0.2) } }
        return Triple(atk, def, hp to eff)
    }

    data class BestGearSwap(val slot: String, val itemId: String, val itemName: String, val gain: Double)

    fun findBestGearForSlots(s: GameState): List<BestGearSwap> {
        val slots = listOf(
            Triple("weapon", "atk", s.equipped.weapon),
            Triple("armor", "def", s.equipped.armor),
            Triple("accessory", "hp", s.equipped.accessory),
            Triple("ring", "eff", s.equipped.ring)
        )
        val swaps = mutableListOf<BestGearSwap>()
        for ((slot, effType, curId) in slots) {
            val curScore = scoreGearItem(curId, effType, s.equipLv)
            var bestId: String? = curId
            var bestScore = curScore
            for (entry in s.inv) {
                if (entry.qty <= 0) continue
                val sc = scoreGearItem(entry.id, effType, s.equipLv)
                if (sc > bestScore + 1e-6) {
                    bestScore = sc
                    bestId = entry.id
                }
            }
            if (bestId != null && bestId != curId) {
                val name = GameData.ITEM_MAP[bestId]?.name ?: bestId
                val gain = if (curScore < 0.0) bestScore else bestScore - curScore
                swaps.add(BestGearSwap(slot, bestId, name, gain))
            }
        }
        return swaps
    }

    fun calcReincarnationKarma(s: GameState): Int {
        if (s.realm < 18) return 0
        val realmKarma = 3 + (s.realm - 18) * 2
        val towerKarma = s.towerBestFloor / 10
        val achieveKarma = s.achieved.size / 5
        val codexKarma = StoryData.calcEndingCodexBonus(s.unlockedEndings).karmaFlat
        return max(3, realmKarma + towerKarma + achieveKarma + codexKarma)
    }

    fun calcOfflineGains(s: GameState, elapsedMs: Long): OfflineGainsResult? {
        if (elapsedMs < 60_000L) return null
        val capped = min(elapsedMs, 12L * 3600_000L)
        val minutes = capped / 60_000.0
        val cave = GameData.CAVE_LEVELS.getOrElse(s.caveLv) { GameData.CAVE_LEVELS.first() }
        val cultPerMin = (10 + s.realm * 4) * calcEff(s) * (1 + cave.cultBonus * 0.8)
        val stonesPerMin = (4 + s.realm * 2.5) * (1 + cave.gatherBonus * 0.6) * karmaStoneMult(s)
        return OfflineGainsResult(
            elapsedMs = elapsedMs,
            cappedMs = capped,
            cult = max(10L, floor(cultPerMin * minutes * 0.65).toLong()),
            stones = max(5L, floor(stonesPerMin * minutes * 0.6).toLong()),
            herbs = floor((minutes / 20.0) * (1 + cave.gatherBonus)).toInt()
        )
    }
}
