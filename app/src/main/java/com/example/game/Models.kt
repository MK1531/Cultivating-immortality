package com.example.game

import kotlinx.serialization.Serializable

@Serializable
data class InvEntry(val id: String, val qty: Int)

@Serializable
data class PetEntry(
    val id: String,
    val lv: Int = 1,
    val exp: Int = 0,
    val affinity: Int = 10
)

@Serializable
data class EquippedSlots(
    val weapon: String? = null,
    val armor: String? = null,
    val ring: String? = null,
    val accessory: String? = null
)

@Serializable
data class EnchantEntry(val type: String, val bonus: Int)

@Serializable
data class Relation(
    val id: String,
    val name: String,
    val avatar: String,
    val type: String,
    val favor: Int,
    val desc: String,
    val bonusDesc: String,
    val likes: String
)

@Serializable
data class SpiritualRootState(
    val id: String,
    val tier: String // "common" | "rare" | "epic" | "mythic"
)

@Serializable
data class ItemAffix(
    val type: String, // "crit" | "lifesteal" | "pierce" | "atkPct" | "defPct" | "hpPct" | "cultEff" | "luck"
    val value: Int,
    val rarity: String // "common" | "rare" | "epic" | "mythic"
)

@Serializable
data class ActivePetExpedition(
    val petId: String,
    val routeId: String,
    val startTime: Long,
    val endTime: Long
)

@Serializable
data class StoryAlignment(
    val righteous: Int = 0,
    val demonic: Int = 0,
    val free: Int = 0
)

@Serializable
data class HeartMethod(
    val id: String,
    val name: String,
    val desc: String,
    val bonus: String,
    val valAmount: Double,
    val price: Int
)

@Serializable
data class GameState(
    val realm: Int = 0,
    val cult: Long = 0,
    val hp: Int = 100,
    val sp: Int = 50,
    val bone: Int = 5,
    val wit: Int = 5,
    val luck: Int = 5,
    val eqAtk: Int = 0,
    val eqDef: Int = 0,
    val eqHp: Int = 0,
    val eqEff: Double = 0.0,
    val stones: Long = 120,
    val turn: Int = 1,
    val year: Int = 1,
    val season: Int = 0,
    val inv: List<InvEntry> = listOf(
        InvEntry("pill_basic", 2),
        InvEntry("herb", 3),
        InvEntry("ore_cold_iron", 2),
        InvEntry("stone_up", 1)
    ),
    val skills: List<String> = listOf("fire"),
    val btBoost: Double = 0.0,
    val sect: String? = null,
    val sectContribute: Int = 0,
    val sectRank: Int = 0,
    val sectMissions: Int = 0,
    val recipes: List<String> = listOf("rcp_pill_basic"),
    val totalAlchemy: Int = 0,
    val curZone: Int = -1,
    val zoneFloor: Int = 0,
    val achieved: List<String> = emptyList(),
    val claimedAchievements: List<String> = emptyList(),
    val totalStones: Long = 120,
    val battleWins: Int = 0,
    val totalBattles: Int = 0,
    val gardenPlot: Int = 0,
    val gardenTurnsLeft: Int = 0,
    val skillLv: Map<String, Int> = mapOf("fire" to 1),
    val heartMethods: List<HeartMethod> = emptyList(),
    val equipLv: Map<String, Int> = emptyMap(),
    val caveLv: Int = 0,
    val alchemyLv: Int = 1,
    val alchemyExp: Int = 0,
    val artifactLv: Int = 1,
    val artifactExp: Int = 0,
    val blueprints: List<String> = listOf("bp_sword_cold_iron", "bp_armor_iron"),
    val totalForged: Int = 0,
    val pets: List<PetEntry> = emptyList(),
    val activePet: String? = null,
    val activeFormations: List<String> = emptyList(),
    val daoComprehend: Int = 0,
    val totalSeclude: Int = 0,
    val extremePills: Int = 0,
    val zonesCleared: Int = 0,
    val tournamentWins: Int = 0,
    val exploreEnergy: Int = 100,
    val maxExploreEnergy: Int = 100,
    val sectCompetitionCd: Int = 0,
    val masterTeachCd: Int = 0,
    val sectStipendCd: Int = 0,
    val sectDonateTotal: Long = 0,
    val learnedSectTechs: List<String> = emptyList(),
    val daoHeart: String? = null,
    val spiritItems: List<InvEntry> = emptyList(),
    val activeSectTech: String? = null,
    val tribulationWeapons: Map<String, Boolean> = emptyMap(),
    val enchantSlots: Map<String, EnchantEntry> = emptyMap(),
    val autoAlchemy: Boolean = false,
    val equipped: EquippedSlots = EquippedSlots(),
    val relations: List<Relation> = GameData.DEFAULT_RELATIONS,
    val activeCompanion: String? = null,
    val autoMeditate: Boolean = false,
    val reincarnations: Int = 0,
    val karma: Int = 0,
    val karmaPerks: Map<String, Int> = emptyMap(),
    val lastActiveAt: Long = System.currentTimeMillis(),
    val towerFloor: Int = 1,
    val towerBestFloor: Int = 0,
    val spiritualRoot: SpiritualRootState? = null,
    val itemAffixes: Map<String, List<ItemAffix>> = emptyMap(),
    val petExpeditions: List<ActivePetExpedition> = emptyList(),
    val auctionBoughtIds: List<String> = emptyList(),
    val auctionManualSeedOffset: Int = 0,
    val autoSellWeakGear: Boolean = false,
    val storyChoices: Map<String, String> = emptyMap(),
    val storySubChoices: Map<String, String> = emptyMap(),
    val storyAlignment: StoryAlignment = StoryAlignment(),
    val storyEndingId: String? = null,
    val unlockedEndings: List<String> = emptyList(),
    val dualCultCd: Map<String, Int> = emptyMap(),
    val furnaceLv: Int = 0,
    val mutatedPills: Int = 0,
    val lastBackupTurn: Int = 0,
    val lastBackupAt: Long = 0L,
    val heavenlyWeapons: List<String> = emptyList(),
    val roguelikeBestFloor: Int = 0,
    val decreeSeasonKey: String = "",
    val decreeProgress: Map<String, Int> = emptyMap(),
    val decreeClaimed: List<String> = emptyList(),
    val spiritHpBonus: Int = 0
)

data class Realm(
    val name: String,
    val cult: Long,
    val hp: Int,
    val atk: Int,
    val def: Int,
    val sp: Int,
    val baseChance: Double
)

data class Item(
    val id: String,
    val name: String,
    val desc: String,
    val price: Int,
    val effect: String,
    val valAmount: Double,
    val recipeId: String? = null,
    val blueprintId: String? = null
)

data class ArtifactBlueprint(
    val id: String,
    val name: String,
    val result: String,
    val slot: String,
    val materials: List<InvEntry>,
    val stoneCost: Int,
    val desc: String,
    val minLevel: Int
)

data class Monster(
    val name: String,
    val hp: Int,
    val atk: Int,
    val def: Int,
    val stoneMin: Int,
    val stoneMax: Int,
    val cult: Int,
    val zone: Int
)

data class Skill(
    val id: String,
    val name: String,
    val desc: String,
    val dmgMult: Double? = null,
    val spCost: Int,
    val minRealm: Int,
    val maxLevel: Int = 5,
    val healPct: Double? = null,
    val drainPct: Double? = null,
    val trueDmg: Int? = null,
    val shield: Boolean = false
)

data class MissionType(
    val id: String,
    val name: String,
    val desc: String,
    val baseReward: Int,
    val stoneReward: Int,
    val cultReward: Int,
    val hpRisk: Int,
    val energyCost: Int
)

data class Sect(
    val id: String,
    val name: String,
    val desc: String,
    val needRealm: Int,
    val bonus: String,
    val bonusVal: Double,
    val colorHex: Long
)

data class Recipe(
    val id: String,
    val name: String,
    val result: String,
    val need: Int,
    val yieldQty: Int,
    val desc: String
)

data class ZoneLoot(val id: String, val weight: Int, val name: String)

data class ZoneBoss(
    val name: String,
    val hp: Int,
    val atk: Int,
    val def: Int,
    val stoneReward: Int,
    val cultReward: Int,
    val loot: String
)

data class Zone(
    val name: String,
    val desc: String,
    val minRealm: Int,
    val floors: Int,
    val stoneMin: Int,
    val stoneMax: Int,
    val cultMin: Int,
    val cultMax: Int,
    val loot: List<ZoneLoot>,
    val boss: ZoneBoss
)

data class PillQuality(val name: String, val mult: Double, val colorHex: Long)

data class CaveLevel(
    val name: String,
    val cost: Int,
    val cultBonus: Double,
    val restBonus: Double,
    val gatherBonus: Double
)

data class PetType(
    val id: String,
    val name: String,
    val desc: String,
    val bonus: String,
    val valAmount: Double,
    val price: Int,
    val icon: String
)

data class Formation(
    val id: String,
    val name: String,
    val desc: String,
    val effect: String,
    val valAmount: Double,
    val cost: Int,
    val matId: String,
    val matQty: Int
)

data class FormationSynergy(
    val id: String,
    val name: String,
    val desc: String,
    val requires: Pair<String, String>,
    val effects: Map<String, Double>,
    val bonusLabels: List<String>,
    val icon: String
)

data class DaoHeart(
    val id: String,
    val name: String,
    val desc: String,
    val atkBonus: Int = 0,
    val defBonus: Int = 0,
    val hpBonus: Int = 0,
    val critChance: Double = 0.0,
    val dodgeBonus: Double = 0.0,
    val spRegenBonus: Double = 0.0,
    val cultBonus: Double = 0.0,
    val gatherBonus: Double = 0.0,
    val spCostBonus: Double = 0.0
)

data class SpiritItem(
    val id: String,
    val name: String,
    val desc: String,
    val effect: String,
    val valAmount: Int,
    val rarity: Double
)

data class SectShopItem(
    val id: String,
    val quantity: Int,
    val cost: Int,
    val name: String,
    val minRank: Int = 0
)

data class SectTechnique(
    val id: String,
    val name: String,
    val desc: String,
    val sect: String,
    val effect: String,
    val valAmount: Double,
    val cost: Int
)

data class PetEvolution(
    val id: String,
    val next: String,
    val name: String,
    val desc: String,
    val cost: Int,
    val reqLv: Int
)

data class TribulationWeapon(
    val id: String,
    val name: String,
    val desc: String,
    val atk: Int = 0,
    val def: Int = 0,
    val hp: Int = 0,
    val price: Int
)

data class Achievement(
    val id: String,
    val name: String,
    val desc: String,
    val icon: String,
    val reward: Int
)

data class KarmaPerk(
    val id: String,
    val name: String,
    val desc: String,
    val maxLv: Int,
    val baseCost: Int,
    val costStep: Int,
    val icon: String
)

data class LogEntry(val id: Long, val text: String, val type: String)
data class FloatPopup(val id: Long, val text: String, val colorHex: Long)

object GameData {
    val TRIBULATION_REALMS = setOf(6, 9, 12, 15, 18)

    val REALMS = listOf(
        Realm("炼气一层", 100, 0, 0, 0, 0, 0.60),
        Realm("炼气二层", 200, 15, 2, 1, 5, 0.55),
        Realm("炼气三层", 400, 30, 4, 2, 10, 0.50),
        Realm("炼气四层", 700, 50, 6, 4, 18, 0.45),
        Realm("炼气五层", 1100, 70, 8, 6, 26, 0.40),
        Realm("炼气六层", 1600, 100, 12, 8, 36, 0.38),
        Realm("筑基初期", 2500, 180, 20, 14, 60, 0.30),
        Realm("筑基中期", 4000, 280, 30, 22, 90, 0.25),
        Realm("筑基后期", 6000, 400, 42, 32, 130, 0.20),
        Realm("金丹初期", 10000, 700, 70, 50, 220, 0.15),
        Realm("金丹中期", 18000, 1200, 110, 80, 350, 0.10),
        Realm("金丹后期", 30000, 2000, 170, 120, 550, 0.08),
        Realm("元婴初期", 60000, 4000, 280, 200, 900, 0.06),
        Realm("元婴中期", 120000, 8000, 450, 320, 1500, 0.04),
        Realm("元婴后期", 240000, 16000, 700, 500, 2500, 0.03),
        Realm("化神初期", 500000, 35000, 1200, 850, 4500, 0.02),
        Realm("化神中期", 900000, 70000, 2000, 1400, 8000, 0.015),
        Realm("化神后期", 1600000, 150000, 3500, 2500, 15000, 0.01),
        Realm("合体期", 3000000, 300000, 7000, 5000, 30000, 0.006),
        Realm("大乘期", 5000000, 500000, 15000, 10000, 60000, 0.004),
        Realm("渡劫期", 8000000, 750000, 55000, 42000, 250000, 0.002),
        Realm("飞升境", 99999999, 9999999, 999999, 999999, 9999999, 0.0)
    )

    val ITEMS = listOf(
        Item("pill_basic", "聚气丹", "修为 +80", 30, "cult", 80.0),
        Item("pill_adv", "培元丹", "修为 +300", 120, "cult", 300.0),
        Item("pill_gold", "金丹玉露", "修为 +1200", 500, "cult", 1200.0),
        Item("pill_realm", "破境丹", "突破概率 +15%", 800, "btBoost", 0.15),
        Item("herb", "灵草", "回复生命 40", 25, "heal", 40.0),
        Item("herb_adv", "灵芝", "回复生命 120", 80, "heal", 120.0),
        Item("pill_spirit", "凝神丹", "灵力 +50", 60, "spHeal", 50.0),
        Item("pill_qi", "聚灵丹", "灵力 +150", 180, "spHeal", 150.0),
        Item("pill_body", "淬体丹", "根骨 +2", 350, "bone", 2.0),
        Item("stone_up", "玄铁精粹", "装备强化材料", 200, "mat", 0.0),
        Item("stone_high", "天外陨铁", "高级强化材料", 800, "mat", 0.0),
        Item("sword_iron", "铁剑", "攻击 +12", 150, "atk", 12.0),
        Item("sword_gold", "金阳剑", "攻击 +40", 600, "atk", 40.0),
        Item("sword_ancient", "古尘剑", "攻击 +80", 2000, "atk", 80.0),
        Item("armor_cloth", "灵蚕衣", "防御 +20", 300, "def", 20.0),
        Item("armor_iron", "玄铁甲", "防御 +50", 800, "def", 50.0),
        Item("armor_spirit", "天蚕甲", "防御 +100", 2500, "def", 100.0),
        Item("ring", "纳灵戒", "修炼效率 +25%", 1000, "eff", 0.25),
        Item("ring_adv", "聚灵戒", "修炼效率 +50%", 3000, "eff", 0.50),
        Item("amulet", "护身符", "生命 +60", 400, "hp", 60.0),
        Item("manual_basic", "基础心法", "根骨 +1", 500, "bone", 1.0),
        Item("manual_adv", "玄天心法", "根骨 +3", 2000, "bone", 3.0),
        Item("hm_basic", "吐纳术", "修炼效率 +10%", 200, "hm", 0.0),
        Item("hm_iron", "铁骨功", "生命 +80", 400, "hm", 0.0),
        Item("hm_flow", "流水诀", "防御 +15", 600, "hm", 0.0),
        Item("hm_blaze", "烈焰心法", "火系伤害 +20%", 800, "hm", 0.0),
        Item("hm_frost", "寒冰心法", "冰系伤害 +20%", 800, "hm", 0.0),
        Item("hm_violet", "紫霄诀", "雷系伤害 +25%", 1200, "hm", 0.0),
        Item("hm_life", "长生诀", "每回合回复5%生命", 1500, "hm", 0.0),
        Item("pet_food", "灵兽丹", "灵宠经验 +30", 100, "petFood", 30.0),
        Item("pet_food_adv", "天灵丹", "灵宠经验 +100", 400, "petFood", 100.0),
        Item("enchant_stone", "附魔石", "初级附魔材料", 300, "enchant", 0.0),
        Item("enchant_crystal", "附魔水晶", "高级附魔材料", 1000, "enchant", 0.0),
        Item("pill_big", "大还丹", "修为 +2500", 1000, "cult", 2500.0),
        Item("herb_spirit", "仙灵草", "回复生命 300", 200, "heal", 300.0),
        Item("pill_enlight", "悟道丹", "悟道次数 +1", 500, "dao", 1.0),
        Item("pill_trib", "渡劫丹", "天劫护体", 800, "trib", 15.0),
        Item("pill_life", "回春丹", "满血满灵力", 600, "fullHeal", 0.0),
        Item("pill_soul", "养魂丹", "灵力 +280", 420, "spBoost", 280.0),
        Item("pill_energy", "回元丹", "回复神识体力 50", 140, "energy", 50.0),
        Item("pill_nascent", "元婴紫丹", "修为 +12000", 4200, "cult", 12000.0),
        Item("pill_divine", "化神仙露", "修为 +60000", 18000, "cult", 60000.0),
        Item("pill_fortune", "天运灵丹", "气运永久 +1", 2200, "luck", 1.0),
        Item("sword_celestial", "紫霄仙剑", "攻击 +220", 6500, "atk", 220.0),
        Item("armor_jade", "玄冥玉甲", "防御 +260", 7200, "def", 260.0),
        Item("ring_void", "混沌灵戒", "修炼效率 +85%", 8500, "eff", 0.85),
        Item("amulet_dragon", "真龙玉佩", "生命 +450", 3200, "hp", 450.0),
        Item("pet_food_myth", "神兽仙粮", "灵宠经验 +350", 1200, "petFood", 350.0),
        Item("scroll_pill_adv", "培元丹方卷", "研习解锁【培元丹方】", 300, "recipe", 0.0, recipeId = "rcp_pill_adv"),
        Item("scroll_pill_spirit", "凝神丹方卷", "研习解锁【凝神丹方】", 350, "recipe", 0.0, recipeId = "rcp_pill_spirit"),
        Item("scroll_pill_gold", "金丹玉露方卷", "研习解锁【金丹玉露方】", 1200, "recipe", 0.0, recipeId = "rcp_pill_gold"),
        Item("scroll_stone_up", "玄铁精粹方卷", "研习解锁【玄铁精粹炼制】", 900, "recipe", 0.0, recipeId = "rcp_stone_up"),
        Item("scroll_pill_enlight", "悟道丹方卷", "研习解锁【悟道丹方】", 1500, "recipe", 0.0, recipeId = "rcp_pill_enlight"),
        Item("scroll_pill_life", "回春丹方卷", "研习解锁【回春丹方】", 1800, "recipe", 0.0, recipeId = "rcp_pill_life"),
        Item("ore_cold_iron", "寒铁矿", "炼器灵矿，可锻造寒铁流霜剑、玄铁甲", 180, "mat", 0.0),
        Item("ore_star_silver", "星辰银", "采自星辉的罕见银矿，中阶炼器主材", 480, "mat", 0.0),
        Item("ore_flame_gold", "赤炎金", "地火淬炼的稀世赤金，高阶神兵熔材", 1200, "mat", 0.0),
        Item("ore_void_jade", "太虚玄晶", "虚空凝结的绝世晶髓，仙阶法器核心", 3200, "mat", 0.0),
        Item("sword_cold_iron", "寒铁流霜剑", "攻击 +55", 950, "atk", 55.0),
        Item("armor_star_silver", "星辰银纹甲", "防御 +72", 1350, "def", 72.0),
        Item("sword_flame_gold", "赤炎斩岳剑", "攻击 +135", 3400, "atk", 135.0),
        Item("armor_flame_gold", "赤炎玄鳞甲", "防御 +155", 4200, "def", 155.0),
        Item("sword_void_jade", "太虚破晓剑", "攻击 +310", 9800, "atk", 310.0),
        Item("armor_void_jade", "太虚混沌铠", "防御 +360", 11200, "def", 360.0),
        Item("bp_scroll_gold_sword", "金阳剑图谱", "研习解锁【金阳剑图谱】", 400, "blueprint", 0.0, blueprintId = "bp_sword_gold"),
        Item("bp_scroll_star_armor", "星辰银纹甲图谱", "研习解锁【星辰银纹甲图谱】", 650, "blueprint", 0.0, blueprintId = "bp_armor_star_silver"),
        Item("bp_scroll_flame_sword", "赤炎斩岳剑图谱", "研习解锁【赤炎斩岳剑图谱】", 1500, "blueprint", 0.0, blueprintId = "bp_sword_flame_gold"),
        Item("bp_scroll_flame_armor", "赤炎玄鳞甲图谱", "研习解锁【赤炎玄鳞甲图谱】", 1800, "blueprint", 0.0, blueprintId = "bp_armor_flame_gold"),
        Item("bp_scroll_void_sword", "太虚破晓剑图谱", "研习解锁【太虚破晓剑图谱】", 3600, "blueprint", 0.0, blueprintId = "bp_sword_void_jade"),
        Item("bp_scroll_void_armor", "太虚混沌铠图谱", "研习解锁【太虚混沌铠图谱】", 4200, "blueprint", 0.0, blueprintId = "bp_armor_void_jade")
    )

    val ITEM_MAP: Map<String, Item> = ITEMS.associateBy { it.id }

    val MONSTERS = listOf(
        Monster("野狼", 30, 5, 1, 15, 35, 10, 0),
        Monster("石傀儡", 60, 10, 5, 25, 65, 25, 0),
        Monster("幽魂", 40, 12, 2, 35, 85, 40, 0),
        Monster("毒蛇", 25, 8, 1, 20, 45, 15, 0),
        Monster("妖狐", 80, 18, 6, 55, 130, 70, 1),
        Monster("山魈", 120, 25, 10, 75, 180, 120, 1),
        Monster("散修刺客", 140, 35, 12, 100, 240, 180, 1),
        Monster("黑风寨主", 160, 40, 15, 120, 280, 200, 1),
        Monster("妖兽饕餮", 280, 55, 25, 200, 460, 500, 2),
        Monster("魔道长老", 450, 90, 40, 360, 820, 1200, 2),
        Monster("血魔老祖", 600, 120, 60, 500, 1200, 2000, 2),
        Monster("上古凶兽", 900, 180, 80, 750, 1700, 3000, 3),
        Monster("天劫雷灵", 2800, 450, 200, 2200, 5600, 10000, 3),
        Monster("九幽魔龙", 4000, 600, 300, 4200, 9600, 20000, 3)
    )

    val SKILLS = listOf(
        Skill("fire", "烈焰诀", "火系伤害", dmgMult = 1.5, spCost = 15, minRealm = 0),
        Skill("ice", "寒冰咒", "冰系伤害", dmgMult = 1.8, spCost = 25, minRealm = 3),
        Skill("thunder", "天雷引", "雷系伤害", dmgMult = 2.5, spCost = 45, minRealm = 6),
        Skill("heal", "回春术", "回复生命", healPct = 0.30, spCost = 20, minRealm = 1),
        Skill("shield", "金钟罩", "提升防御", shield = true, spCost = 15, minRealm = 2),
        Skill("sword", "万剑诀", "剑气伤害", dmgMult = 2.0, spCost = 35, minRealm = 4),
        Skill("soul", "噬魂咒", "吸血攻击", dmgMult = 1.6, drainPct = 0.30, spCost = 30, minRealm = 5),
        Skill("void", "虚空斩", "无视防御", trueDmg = 200, spCost = 50, minRealm = 8)
    )

    val HEART_METHODS = listOf(
        HeartMethod("hm_basic", "吐纳术", "基础修炼法门", "cultEff", 0.10, 200),
        HeartMethod("hm_iron", "铁骨功", "炼体之术，生命+80", "hp", 80.0, 400),
        HeartMethod("hm_flow", "流水诀", "身法提升，防御+15", "def", 15.0, 600),
        HeartMethod("hm_blaze", "烈焰心法", "火系伤害+20%", "fireDmg", 0.20, 800),
        HeartMethod("hm_frost", "寒冰心法", "冰系伤害+20%", "iceDmg", 0.20, 800),
        HeartMethod("hm_violet", "紫霄诀", "雷系伤害+25%", "thunderDmg", 0.25, 1200),
        HeartMethod("hm_life", "长生诀", "每回合回复5%生命", "regen", 0.05, 1500)
    )

    val MISSION_TYPES = listOf(
        MissionType("collect", "采集灵药", "采集仙山灵草进献丹房", 25, 55, 50, 0, 5),
        MissionType("hunt", "猎杀妖兽", "清剿山门外围游荡妖兽", 32, 85, 65, 16, 7),
        MissionType("escort", "护送商队", "护送灵石商队往返坊市", 40, 135, 45, 28, 8),
        MissionType("explore", "探索古迹", "勘察宗门禁地外围遗迹", 50, 160, 110, 24, 10),
        MissionType("boss", "讨伐妖王", "协同执事围剿一方妖首", 85, 300, 220, 45, 14)
    )

    val SECTS = listOf(
        Sect("sword", "剑宗", "以剑入道，攻击出众", 0, "atk", 3.0, 0xFFA63A2AL),
        Sect("dan", "丹谷", "丹道圣地，炼丹收益翻倍", 1, "alchemy", 1.0, 0xFF2E6F5EL),
        Sect("array", "阵阁", "阵法大家，防御突出", 2, "def", 4.0, 0xFF4A3560L),
        Sect("beast", "御兽宗", "驯兽之术，战斗掉落提升", 3, "loot", 0.1, 0xFF8F6B2EL)
    )

    val RECIPES = listOf(
        Recipe("rcp_pill_basic", "聚气丹方", "pill_basic", 2, 3, "灵草×2 → 聚气丹×3"),
        Recipe("rcp_pill_adv", "培元丹方", "pill_adv", 3, 2, "灵草×3 → 培元丹×2"),
        Recipe("rcp_herb_adv", "灵芝培植", "herb_adv", 2, 2, "灵草×2 → 灵芝×2"),
        Recipe("rcp_pill_spirit", "凝神丹方", "pill_spirit", 2, 3, "灵草×2 → 凝神丹×3"),
        Recipe("rcp_pill_qi", "聚灵丹方", "pill_qi", 4, 1, "灵草×4 → 聚灵丹×1"),
        Recipe("rcp_pill_body", "淬体丹方", "pill_body", 3, 1, "灵草×3 → 淬体丹×1"),
        Recipe("rcp_pill_gold", "金丹玉露方", "pill_gold", 4, 1, "灵草×4 → 金丹玉露×1"),
        Recipe("rcp_stone_up", "玄铁精粹炼制", "stone_up", 3, 1, "灵草×3 → 玄铁精粹×1"),
        Recipe("rcp_pill_enlight", "悟道丹方", "pill_enlight", 3, 1, "灵草×3 → 悟道丹×1"),
        Recipe("rcp_pill_trib", "渡劫丹方", "pill_trib", 5, 1, "灵草×5 → 渡劫丹×1"),
        Recipe("rcp_pill_life", "回春丹方", "pill_life", 4, 1, "灵草×4 → 回春丹×1"),
        Recipe("rcp_pill_soul", "养魂丹方", "pill_soul", 5, 1, "灵草×5 → 养魂丹×1")
    )

    val ARTIFACT_BLUEPRINTS = listOf(
        ArtifactBlueprint("bp_sword_cold_iron", "寒铁流霜剑图谱", "sword_cold_iron", "weapon", listOf(InvEntry("ore_cold_iron", 2), InvEntry("stone_up", 1)), 200, "寒铁矿×2 + 玄铁精粹×1 → 寒铁流霜剑", 1),
        ArtifactBlueprint("bp_armor_iron", "玄铁甲图谱", "armor_iron", "armor", listOf(InvEntry("stone_up", 2), InvEntry("ore_cold_iron", 1)), 180, "玄铁精粹×2 + 寒铁矿×1 → 玄铁甲", 1),
        ArtifactBlueprint("bp_sword_gold", "金阳剑图谱", "sword_gold", "weapon", listOf(InvEntry("stone_up", 2), InvEntry("ore_star_silver", 1)), 260, "玄铁精粹×2 + 星辰银×1 → 金阳剑", 1),
        ArtifactBlueprint("bp_armor_star_silver", "星辰银纹甲图谱", "armor_star_silver", "armor", listOf(InvEntry("ore_star_silver", 2), InvEntry("stone_up", 2)), 420, "星辰银×2 + 玄铁精粹×2 → 星辰银纹甲", 2),
        ArtifactBlueprint("bp_sword_flame_gold", "赤炎斩岳剑图谱", "sword_flame_gold", "weapon", listOf(InvEntry("ore_flame_gold", 2), InvEntry("stone_high", 2)), 950, "赤炎金×2 + 天外陨铁×2 → 赤炎斩岳剑", 3),
        ArtifactBlueprint("bp_armor_flame_gold", "赤炎玄鳞甲图谱", "armor_flame_gold", "armor", listOf(InvEntry("ore_flame_gold", 2), InvEntry("ore_star_silver", 2), InvEntry("stone_high", 1)), 1100, "赤炎金×2 + 星辰银×2 + 天外陨铁×1 → 赤炎玄鳞甲", 3),
        ArtifactBlueprint("bp_sword_void_jade", "太虚破晓剑图谱", "sword_void_jade", "weapon", listOf(InvEntry("ore_void_jade", 2), InvEntry("ore_flame_gold", 2), InvEntry("stone_high", 2)), 2400, "太虚玄晶×2 + 赤炎金×2 + 天外陨铁×2 → 太虚破晓剑", 5),
        ArtifactBlueprint("bp_armor_void_jade", "太虚混沌铠图谱", "armor_void_jade", "armor", listOf(InvEntry("ore_void_jade", 2), InvEntry("ore_flame_gold", 2), InvEntry("stone_high", 3)), 2800, "太虚玄晶×2 + 赤炎金×2 + 天外陨铁×3 → 太虚混沌铠", 5)
    )

    val ZONES = listOf(
        Zone(
            "青木森林", "低阶妖兽出没，盛产灵药", 0, 3, 30, 75, 15, 35,
            listOf(ZoneLoot("herb", 40, "灵草"), ZoneLoot("pill_basic", 25, "聚气丹"), ZoneLoot("herb_adv", 10, "灵芝"), ZoneLoot("stone_up", 5, "玄铁精粹"), ZoneLoot("ore_cold_iron", 15, "寒铁矿")),
            ZoneBoss("青木蛇王", 200, 20, 8, 220, 100, "herb_adv")
        ),
        Zone(
            "幽暗峡谷", "中阶妖兽出没，灵石矿脉丰富", 3, 4, 85, 190, 35, 80,
            listOf(ZoneLoot("herb_adv", 30, "灵芝"), ZoneLoot("pill_adv", 25, "培元丹"), ZoneLoot("pill_spirit", 20, "凝神丹"), ZoneLoot("stone_up", 15, "玄铁精粹"), ZoneLoot("sword_iron", 5, "铁剑"), ZoneLoot("ore_cold_iron", 18, "寒铁矿"), ZoneLoot("ore_star_silver", 10, "星辰银"), ZoneLoot("bp_scroll_gold_sword", 4, "金阳剑图谱")),
            ZoneBoss("峡谷石魔", 500, 45, 25, 650, 320, "pill_adv")
        ),
        Zone(
            "荒古遗迹", "高阶妖兽盘踞，上古遗宝散落", 6, 5, 200, 440, 85, 200,
            listOf(ZoneLoot("pill_adv", 25, "培元丹"), ZoneLoot("pill_gold", 15, "金丹玉露"), ZoneLoot("pill_realm", 8, "破境丹"), ZoneLoot("stone_high", 12, "天外陨铁"), ZoneLoot("armor_cloth", 10, "灵蚕衣"), ZoneLoot("ring", 3, "纳灵戒"), ZoneLoot("ore_star_silver", 16, "星辰银"), ZoneLoot("ore_flame_gold", 10, "赤炎金"), ZoneLoot("bp_scroll_star_armor", 4, "星辰银纹甲图谱"), ZoneLoot("bp_scroll_flame_sword", 3, "赤炎斩岳剑图谱")),
            ZoneBoss("遗迹守卫", 1500, 120, 60, 1800, 1000, "sword_gold")
        ),
        Zone(
            "天劫雷域", "上古凶兽领域，天材地宝无数", 10, 6, 500, 1100, 220, 520,
            listOf(ZoneLoot("pill_gold", 25, "金丹玉露"), ZoneLoot("pill_realm", 15, "破境丹"), ZoneLoot("stone_high", 18, "天外陨铁"), ZoneLoot("sword_gold", 10, "金阳剑"), ZoneLoot("armor_iron", 8, "玄铁甲"), ZoneLoot("manual_basic", 8, "基础心法"), ZoneLoot("manual_adv", 3, "玄天心法"), ZoneLoot("ore_flame_gold", 16, "赤炎金"), ZoneLoot("ore_void_jade", 8, "太虚玄晶"), ZoneLoot("bp_scroll_void_sword", 3, "太虚破晓剑图谱")),
            ZoneBoss("雷域之主", 5000, 400, 200, 6000, 6000, "sword_ancient")
        )
    )

    val PILL_QUALITIES = listOf(
        PillQuality("下品", 0.8, 0xFF6B5F4FL),
        PillQuality("中品", 1.0, 0xFF2E6F5EL),
        PillQuality("上品", 1.3, 0xFF1F5C6BL),
        PillQuality("极品", 1.8, 0xFF8F6B2EL)
    )

    val CAVE_LEVELS = listOf(
        CaveLevel("简陋洞府", 0, 0.0, 0.0, 0.0),
        CaveLevel("普通洞府", 500, 0.05, 0.10, 0.05),
        CaveLevel("精致洞府", 2000, 0.10, 0.20, 0.10),
        CaveLevel("豪华洞府", 8000, 0.18, 0.35, 0.18),
        CaveLevel("灵气洞府", 20000, 0.30, 0.50, 0.30),
        CaveLevel("仙境洞府", 50000, 0.50, 0.80, 0.50)
    )

    val PET_TYPES = listOf(
        PetType("fox", "灵狐", "敏捷型，闪避+10%", "dodge", 0.10, 800, "狐"),
        PetType("turtle", "玄龟", "防御型，防御+20%", "defPct", 0.20, 1000, "龟"),
        PetType("crane", "仙鹤", "辅助型，灵力恢复+15%", "spRegen", 0.15, 900, "鹤"),
        PetType("dragon", "幼龙", "攻击型，攻击+15%", "atkPct", 0.15, 2000, "龙"),
        PetType("qilin", "麒麟", "全能型，全属性+5%", "all", 0.05, 3000, "麒"),
        PetType("phoenix", "火凤", "火系型，火系伤害+30%", "fireDmgPet", 0.30, 2500, "凤")
    )

    val PET_EVOLUTIONS = listOf(
        PetEvolution("fox", "nine_tail", "九尾灵狐", "九尾狐仙，闪避+25%", 5000, 5),
        PetEvolution("turtle", "tian_gui", "天龟", "通天灵龟，防御+40%", 6000, 5),
        PetEvolution("crane", "celestial", "天鹤", "天外仙鹤，灵力恢复+30%", 5500, 5),
        PetEvolution("dragon", "true_dragon", "真龙", "真龙降世，攻击+35%", 8000, 7),
        PetEvolution("qilin", "celestial_qilin", "天麒", "天降祥瑞，全属性+12%", 10000, 8),
        PetEvolution("phoenix", "red_phoenix", "火凤", "浴火重生，火系伤害+50%", 7000, 6)
    )

    val FORMATIONS = listOf(
        Formation("form_gather", "聚灵阵", "修炼效率+15%", "cultEff", 0.15, 500, "stone_up", 2),
        Formation("form_defend", "守护阵", "防御+25%", "defPct", 0.25, 800, "stone_up", 3),
        Formation("form_attack", "杀伐阵", "攻击+20%", "atkPct", 0.20, 1000, "stone_up", 3),
        Formation("form_heal", "回春阵", "每回合回复3%生命", "regen", 0.03, 1200, "stone_high", 1),
        Formation("form_luck", "祥瑞阵", "气运+3", "luck", 3.0, 1500, "stone_high", 2),
        Formation("form_ward", "护宗大阵", "全属性+8%", "all", 0.08, 3000, "stone_high", 3),
        Formation("form_void", "虚空阵", "探索掉落+20%", "loot", 0.20, 2000, "stone_high", 2),
        Formation("form_alchemy", "炼丹阵", "炼丹成功率+10%", "alchemy", 0.10, 1800, "stone_up", 4),
        Formation("form_crit", "暴击阵", "暴击率+8%", "crit", 8.0, 2500, "stone_high", 3),
        Formation("form_dodge", "迷踪阵", "闪避率+8%", "dodge", 8.0, 2200, "stone_high", 2),
        Formation("form_spirit", "凝神阵", "灵力恢复+10%", "spRegen", 0.10, 1600, "stone_up", 3),
        Formation("form_battle", "战魂阵", "战斗经验+20%", "battleExp", 0.20, 2800, "stone_high", 4)
    )

    val FORMATION_SYNERGIES = listOf(
        FormationSynergy("syn_spirit_blade", "灵煞聚锋阵", "聚灵引脉，杀伐淬锋，攻修兼备。", "form_gather" to "form_attack", mapOf("cultEff" to 0.10, "atkPct" to 0.12), listOf("修炼效率 +10%", "太初攻击 +12%"), "锋"),
        FormationSynergy("syn_xuanwu_life", "玄武长生阵", "金罡护体，造化生息，屹立不倒。", "form_defend" to "form_heal", mapOf("defPct" to 0.15, "hp" to 0.10), listOf("九玄防御 +15%", "气血上限 +10%"), "守"),
        FormationSynergy("syn_fortune_void", "鸿运天开阵", "福泽感应虚空，奇珍异宝自来投。", "form_luck" to "form_void", mapOf("luck" to 5.0, "loot" to 0.15), listOf("天命气运 +5", "秘境掉落 +15%"), "运"),
        FormationSynergy("syn_thunder_soul", "破妄雷魂阵", "神识凝雷，战意沸腾，破灭万邪。", "form_crit" to "form_battle", mapOf("crit" to 6.0, "battleExp" to 0.15), listOf("神识暴击 +6%", "斗法历练 +15%"), "雷"),
        FormationSynergy("syn_primordial_ward", "混元紫府阵", "乾坤共鸣，元神归元，万法生辉。", "form_ward" to "form_spirit", mapOf("all" to 0.08, "cultEff" to 0.10), listOf("全维属性 +8%", "修炼效率 +10%"), "元")
    )

    val DAO_HEART = listOf(
        DaoHeart("dh_iron", "铁心", "坚如铁石，攻+5 防+3", atkBonus = 5, defBonus = 3),
        DaoHeart("dh_flow", "流水心", "柔能克刚，闪避+5% 回灵+3%", dodgeBonus = 0.05, spRegenBonus = 0.03),
        DaoHeart("dh_fire", "烈火心", "一往无前，攻+8 暴击+3%", atkBonus = 8, critChance = 0.03),
        DaoHeart("dh_void", "虚空心", "心如止水，防+6 血+50", defBonus = 6, hpBonus = 50),
        DaoHeart("dh_nature", "自然心", "天人合一，修炼+10% 采集+8%", cultBonus = 0.10, gatherBonus = 0.08),
        DaoHeart("dh_thunder", "雷霆心", "刚猛无匹，攻+12 耗灵-10%", atkBonus = 12, spCostBonus = -0.10)
    )

    val SPIRIT_ITEMS = listOf(
        SpiritItem("spirit_dew", "天地灵露", "蕴含天地灵气，炼化修为+300", "cult", 300, 0.60),
        SpiritItem("spirit_flower", "九幽花", "幽冥之物，炼化根骨+1", "bone", 1, 0.40),
        SpiritItem("spirit_stone", "天星石", "天外坠星之精，炼化获玄铁精粹", "equip_mat", 0, 0.50),
        SpiritItem("spirit_essence", "万物精华", "萃取万物之精，全维+1", "all", 1, 0.20),
        SpiritItem("spirit_thunder", "雷劫精", "天雷劫火之精，悟性+1", "wit", 1, 0.15),
        SpiritItem("spirit_dragon", "龙涎", "真龙之涎，气血上限+200", "hp", 200, 0.08)
    )

    val SECT_SHOP_ITEMS = listOf(
        SectShopItem("pill_basic", 3, 60, "聚气丹"),
        SectShopItem("pill_energy", 2, 90, "回元丹"),
        SectShopItem("pill_adv", 2, 180, "培元丹"),
        SectShopItem("pet_food", 3, 120, "灵兽丹"),
        SectShopItem("stone_up", 2, 120, "玄铁精粹"),
        SectShopItem("pill_enlight", 1, 280, "悟道丹"),
        SectShopItem("pill_big", 1, 360, "大还丹", 1),
        SectShopItem("pet_food_adv", 2, 320, "天灵丹", 1),
        SectShopItem("pill_realm", 1, 450, "破境丹", 1),
        SectShopItem("stone_high", 2, 420, "天外陨铁", 1),
        SectShopItem("enchant_crystal", 1, 500, "附魔水晶", 2),
        SectShopItem("ring", 1, 650, "纳灵戒", 2),
        SectShopItem("manual_adv", 1, 950, "玄天心法", 2),
        SectShopItem("pill_fortune", 1, 1100, "天运灵丹", 3),
        SectShopItem("ore_cold_iron", 2, 110, "寒铁矿"),
        SectShopItem("ore_star_silver", 2, 260, "星辰银", 1),
        SectShopItem("ore_flame_gold", 1, 420, "赤炎金", 2),
        SectShopItem("ore_void_jade", 1, 880, "太虚玄晶", 3),
        SectShopItem("bp_scroll_flame_armor", 1, 580, "赤炎玄鳞甲图谱", 2)
    )

    val SECT_TECHNIQUES = listOf(
        SectTechnique("st_sword", "剑气纵横", "剑宗秘术，攻击+30%", "sword", "atk", 0.30, 600),
        SectTechnique("st_alchemy", "丹道真言", "丹谷秘术，炼丹成功率+15%", "dan", "alchemy", 0.15, 600),
        SectTechnique("st_array", "万阵归一", "阵阁秘术，所有阵法效果+20%", "array", "form", 0.20, 600),
        SectTechnique("st_beast", "兽灵共鸣", "御兽宗秘术，灵宠加成+15%", "beast", "pet", 0.15, 600),
        SectTechnique("st_heal", "回春秘法", "宗门通用秘术，休息回复+25%", "heal", "rest", 0.25, 500),
        SectTechnique("st_battle", "战意冲霄", "宗门通用秘术，暴击率+10%", "battle", "crit", 0.10, 750)
    )

    val TRIBULATION_WEAPONS = listOf(
        TribulationWeapon("tw_1", "雷劫剑", "渡劫期本命剑", atk = 200, price = 50000),
        TribulationWeapon("tw_2", "天蚕丝甲", "天蚕神丝编织", def = 150, hp = 500, price = 40000),
        TribulationWeapon("tw_3", "混元珠", "蕴含天地法则", atk = 100, def = 100, hp = 300, price = 60000)
    )

    val ACHIEVEMENTS = listOf(
        Achievement("first_break", "初入仙途", "首次突破境界", "芽", 100),
        Achievement("foundation", "筑基成功", "踏入筑基期", "基", 300),
        Achievement("golden", "结成金丹", "金丹大道", "丹", 500),
        Achievement("battle_10", "小有名气", "战斗胜利10次", "战", 150),
        Achievement("battle_50", "百战不殆", "战斗胜利50次", "锐", 300),
        Achievement("rich", "腰缠万贯", "拥有3000灵石", "富", 200),
        Achievement("sect_join", "拜入宗门", "加入一个宗门", "宗", 200),
        Achievement("sect_rank", "宗门长老", "晋升为长老", "老", 400),
        Achievement("alchemy_10", "炼丹入门", "炼制丹药10次", "炉", 150),
        Achievement("alchemy_50", "炼丹大师", "炼制丹药50次", "圣", 400),
        Achievement("explorer", "秘境探索者", "通关任意秘境", "探", 200),
        Achievement("zone_master", "秘境霸主", "通关所有秘境", "霸", 600),
        Achievement("pet_master", "御兽宗师", "拥有并进阶灵宠", "兽", 300),
        Achievement("treasure_hunter", "寻宝猎人", "在秘境获得极品装备", "宝", 250),
        Achievement("dao_init", "初窥道法", "悟道次数达到3次", "道", 300),
        Achievement("seclude_10", "闭关修炼", "闭关总回合达到10", "静", 200),
        Achievement("form_master", "阵法大师", "激活4个以上阵法", "阵", 350),
        Achievement("elixir", "炼制极品", "炼制出极品丹药", "极", 300),
        Achievement("legendary", "传奇修士", "境界达到化神后期", "尊", 800),
        Achievement("immortal", "飞升成仙", "飞升飞升境", "仙", 1000),
        Achievement("artifact_5", "初窥器道", "在炼器坊铸造5件法器或护甲", "铸", 250),
        Achievement("artifact_20", "神兵天匠", "在炼器坊铸造20件法器或护甲", "匠", 600)
    )

    val DEFAULT_RELATIONS = listOf(
        Relation("feiyu", "沈砺锋", "剑", "生死挚友", 15, "本尊在凡世时的生死挚友，惊澜叠浪剑诀传人。为人坚毅豪迈，义薄云天。最喜高阶兵刃与灵药。", "生死与共：打坐修炼获得额外3%攻击力，并在秘境战斗中防御提升5%。", "武器/药草"),
        Relation("yaoyi", "洛清徽", "琴", "清商仙友", 20, "清商谷高阶女修，冰肌玉骨，神色清冷但内心温驯。精通奇药药理与灵液淬炼。最喜极品丹药与灵草。", "素手调理：使用任何药品或灵草进行生命/灵力回复时，回复成效额外提升15%。", "丹药/灵草"),
        Relation("hanli", "顾守拙", "瓶", "至交道友", 10, "行事缜密异常、极度谨慎。擅长炼丹，随身携一尊古朴药鼎。最喜奇特炼丹配方。", "明哲守拙：天玄气运+3，且秘境探索遭遇奇遇的概率提升10%。", "丹药/配方"),
        Relation("ziling", "萧绾星", "莲", "绝代红颜", 25, "沧澜星渚第一绝色仙姝，长于商会交际。通晓诸天万宝楼市的奇秘规则。最喜精美饰品与灵石。", "万宝奇缘：前往万宝坊市交易时，所有法货购买所需灵石折扣10%。", "附魔/玄铁")
    )

    val KARMA_PERKS = listOf(
        KarmaPerk("karma_cult", "道韵亲和", "修炼效率 +25% / 级", 5, 1, 1, "道"),
        KarmaPerk("karma_stats", "不灭仙躯", "生命 / 攻击 / 防御 +15% / 级", 5, 1, 1, "躯"),
        KarmaPerk("karma_stones", "灵运亨通", "灵石与妖塔收益 +20% / 级", 5, 1, 1, "运"),
        KarmaPerk("karma_start", "前世遗泽", "初始灵石 +500、灵草 +5 / 级", 3, 2, 1, "遗"),
        KarmaPerk("karma_bt", "天道垂青", "突破与渡劫成功率 +3% / 级", 5, 2, 1, "劫")
    )

    val SEASONS_ZH = listOf("春", "夏", "秋", "冬")
    val SEASONS_EN = listOf("Spring", "Summer", "Autumn", "Winter")
    val SECT_RANKS_ZH = listOf("外门弟子", "内门弟子", "宗门长老", "首席供奉", "太上长老")
    val SECT_RANKS_EN = listOf("Outer Disciple", "Inner Disciple", "Elder", "Chief Guest", "Grand Elder")
}
