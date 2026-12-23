package com.example.game

import android.util.Base64
import kotlinx.serialization.json.Json
import java.nio.charset.StandardCharsets

enum class Lang { ZH, EN }

fun tr(lang: Lang, zh: String, en: String): String = if (lang == Lang.EN) en else zh

object I18n {
    private val REALMS_EN = listOf(
        "Qi Refining I", "Qi Refining II", "Qi Refining III", "Qi Refining IV", "Qi Refining V", "Qi Refining VI",
        "Foundation Early", "Foundation Mid", "Foundation Late",
        "Golden Core Early", "Golden Core Mid", "Golden Core Late",
        "Nascent Soul Early", "Nascent Soul Mid", "Nascent Soul Late",
        "Soul Formation Early", "Soul Formation Mid", "Soul Formation Late",
        "Body Integration", "Mahayana", "Tribulation", "Ascension"
    )

    private val ITEMS_EN = mapOf(
        "pill_basic" to ("Qi Gathering Pill" to "Cult +80"),
        "pill_adv" to ("Foundation Pill" to "Cult +300"),
        "pill_gold" to ("Golden Core Dew" to "Cult +1200"),
        "pill_realm" to ("Breakthrough Pill" to "BT Chance +15%"),
        "herb" to ("Spirit Herb" to "Heal 40 HP"),
        "herb_adv" to ("Spirit Lingzhi" to "Heal 120 HP"),
        "pill_spirit" to ("Focus Pill" to "SP +50"),
        "pill_qi" to ("Qi Surge Pill" to "SP +150"),
        "pill_body" to ("Body Temper Pill" to "Bone +2"),
        "stone_up" to ("Refined Iron" to "Upgrade Material"),
        "stone_high" to ("Meteor Iron" to "High-tier Material"),
        "sword_iron" to ("Iron Sword" to "ATK +12"),
        "sword_gold" to ("Sunburst Sword" to "ATK +40"),
        "sword_ancient" to ("Ancient Dust Blade" to "ATK +80"),
        "armor_cloth" to ("Spirit Silk Robe" to "DEF +20"),
        "armor_iron" to ("Dark Iron Armor" to "DEF +50"),
        "armor_spirit" to ("Celestial Silk Mail" to "DEF +100"),
        "ring" to ("Qi Ring" to "Cult Eff +25%"),
        "ring_adv" to ("Spirit Ring" to "Cult Eff +50%"),
        "amulet" to ("Ward Talisman" to "HP +60"),
        "manual_basic" to ("Basic Manual" to "Bone +1"),
        "manual_adv" to ("Sky Profound Manual" to "Bone +3"),
        "hm_basic" to ("Breathing Art" to "Cult Eff +10%"),
        "hm_iron" to ("Iron Bone Art" to "HP +80"),
        "hm_flow" to ("Flowing Water Art" to "DEF +15"),
        "hm_blaze" to ("Blaze Heart Art" to "Fire DMG +20%"),
        "hm_frost" to ("Frost Heart Art" to "Ice DMG +20%"),
        "hm_violet" to ("Violet Thunder Art" to "Thunder DMG +25%"),
        "hm_life" to ("Longevity Art" to "Regen 5% HP/turn"),
        "pet_food" to ("Beast Pill" to "Pet EXP +30"),
        "pet_food_adv" to ("Heaven Beast Pill" to "Pet EXP +100"),
        "enchant_stone" to ("Enchant Stone" to "Basic Enchant Mat"),
        "enchant_crystal" to ("Enchant Crystal" to "Advanced Enchant Mat"),
        "pill_big" to ("Grand Return Pill" to "Cult +2500"),
        "herb_spirit" to ("Immortal Herb" to "Heal 300 HP"),
        "pill_enlight" to ("Enlightenment Pill" to "Insight +1"),
        "pill_trib" to ("Tribulation Pill" to "Lightning Ward"),
        "pill_life" to ("Spring Revival Pill" to "Full HP & SP"),
        "pill_soul" to ("Soul Nourish Pill" to "SP +280"),
        "pill_energy" to ("Energy Pill" to "Energy +50"),
        "pill_nascent" to ("Nascent Purple Pill" to "Cult +12000"),
        "pill_divine" to ("Divine Dew" to "Cult +60000"),
        "pill_fortune" to ("Fortune Pill" to "Luck +1"),
        "sword_celestial" to ("Violet Immortal Blade" to "ATK +220"),
        "armor_jade" to ("Nether Jade Armor" to "DEF +260"),
        "ring_void" to ("Chaos Spirit Ring" to "Cult Eff +85%"),
        "amulet_dragon" to ("True Dragon Jade" to "HP +450"),
        "pet_food_myth" to ("Mythic Beast Feed" to "Pet EXP +350"),
        "ore_cold_iron" to ("Cold Iron Ore" to "Forging Ore"),
        "ore_star_silver" to ("Star Silver" to "Mid-tier Forging Ore"),
        "ore_flame_gold" to ("Flame Gold" to "High-tier Forging Ore"),
        "ore_void_jade" to ("Void Crystal" to "Immortal Forging Core"),
        "sword_cold_iron" to ("Frost Iron Sword" to "ATK +55"),
        "armor_star_silver" to ("Starlight Armor" to "DEF +72"),
        "sword_flame_gold" to ("Flamegold Cleaver" to "ATK +135"),
        "armor_flame_gold" to ("Flame Scale Mail" to "DEF +155"),
        "sword_void_jade" to ("Void Dawn Sword" to "ATK +310"),
        "armor_void_jade" to ("Void Chaos Armor" to "DEF +360")
    )

    private val SECTS_EN = mapOf(
        "sword" to ("Sword Sect" to "Masters of the blade, ATK bonus"),
        "dan" to ("Pill Valley" to "Alchemy masters, double pill yield"),
        "array" to ("Array Pavilion" to "Wards & formations, DEF bonus"),
        "beast" to ("Beast Sect" to "Spirit beast tamers, loot bonus")
    )

    private val ZONES_EN = listOf(
        "Verdant Forest" to "Low-tier beasts and spirit herbs",
        "Shadow Canyon" to "Mid-tier beasts and stone veins",
        "Ancient Ruins" to "High-tier guardians and relics",
        "Thunder Realm" to "Primordial beasts and sky treasures"
    )

    private val SECT_TECH_EN = mapOf(
        "st_sword" to ("Sword Qi Horizon" to "ATK +30%"),
        "st_alchemy" to ("Elixir Mantra" to "Alchemy Success +15%"),
        "st_array" to ("Myriad Array Unity" to "Formation Effect +20%"),
        "st_beast" to ("Beast Resonance" to "Pet Bonus +15%"),
        "st_heal" to ("Revival Secret" to "Rest Recovery +25%"),
        "st_battle" to ("Sky-High Valor" to "Crit Rate +10%")
    )

    fun realmLabel(lang: Lang, idx: Int, zh: String): String =
        if (lang == Lang.EN) REALMS_EN.getOrElse(idx) { zh } else zh

    fun seasonLabel(lang: Lang, season: Int): String =
        if (lang == Lang.EN) GameData.SEASONS_EN.getOrElse(season) { "Spring" }
        else GameData.SEASONS_ZH.getOrElse(season) { "春" }

    fun sectRankLabel(lang: Lang, rank: Int): String =
        if (lang == Lang.EN) GameData.SECT_RANKS_EN.getOrElse(rank) { "Elder" }
        else GameData.SECT_RANKS_ZH.getOrElse(rank) { "长老" }

    fun itemName(lang: Lang, id: String, zh: String): String =
        if (lang == Lang.EN) ITEMS_EN[id]?.first ?: zh else zh

    fun itemDesc(lang: Lang, id: String, zh: String): String =
        if (lang == Lang.EN) ITEMS_EN[id]?.second ?: zh else zh

    fun sectName(lang: Lang, id: String, zh: String): String =
        if (lang == Lang.EN) SECTS_EN[id]?.first ?: zh else zh

    fun sectDesc(lang: Lang, id: String, zh: String): String =
        if (lang == Lang.EN) SECTS_EN[id]?.second ?: zh else zh

    fun zoneName(lang: Lang, idx: Int, zh: String): String =
        if (lang == Lang.EN) ZONES_EN.getOrNull(idx)?.first ?: zh else zh

    fun zoneDesc(lang: Lang, idx: Int, zh: String): String =
        if (lang == Lang.EN) ZONES_EN.getOrNull(idx)?.second ?: zh else zh

    fun sectTechName(lang: Lang, id: String, zh: String): String =
        if (lang == Lang.EN) SECT_TECH_EN[id]?.first ?: zh else zh

    fun sectTechDesc(lang: Lang, id: String, zh: String): String =
        if (lang == Lang.EN) SECT_TECH_EN[id]?.second ?: zh else zh

    fun formatCountdown(ms: Long): String {
        val totalSec = (ms / 1000L).coerceAtLeast(0L)
        val h = totalSec / 3600L
        val m = (totalSec % 3600L) / 60L
        val s = totalSec % 60L
        return "%02d:%02d:%02d".format(h, m, s)
    }

    fun formatDurationHuman(ms: Long, lang: Lang): String {
        val totalSec = (ms / 1000L).coerceAtLeast(0L)
        val h = totalSec / 3600L
        val m = (totalSec % 3600L) / 60L
        val s = totalSec % 60L
        return if (lang == Lang.EN) {
            when {
                h > 0 -> "${h}h ${m}m"
                m > 0 -> "${m}m ${s}s"
                else -> "${s}s"
            }
        } else {
            when {
                h > 0 -> "${h}小时${m}分"
                m > 0 -> "${m}分${s}秒"
                else -> "${s}秒"
            }
        }
    }

    fun categorizeItem(item: Item): String = when {
        item.effect in listOf("atk", "def", "hp", "eff") -> "equip"
        item.effect == "recipe" -> "recipe"
        item.effect == "blueprint" -> "blueprint"
        item.effect == "hm" || item.id.contains("manual") -> "manual"
        item.effect in listOf("mat", "enchant", "petFood") -> "mat"
        else -> "pill"
    }

    fun itemTag(item: Item, lang: Lang): String = when {
        item.effect == "cult" -> tr(lang, "修灵", "Cult")
        item.effect in listOf("heal", "fullHeal") -> tr(lang, "生息", "Heal")
        item.effect in listOf("spHeal", "spBoost", "energy") -> tr(lang, "灵元", "SP")
        item.effect == "atk" -> tr(lang, "法器", "Wpn")
        item.effect == "def" -> tr(lang, "护甲", "Arm")
        item.effect == "eff" -> tr(lang, "辅道", "Ring")
        item.effect == "hp" -> tr(lang, "护符", "Charm")
        item.effect in listOf("btBoost", "trib") -> tr(lang, "辟劫", "BT")
        item.effect in listOf("dao", "luck") -> tr(lang, "道韵", "Dao")
        item.effect == "petFood" -> tr(lang, "灵宠", "Pet")
        item.id.startsWith("ore_") -> tr(lang, "灵矿", "Ore")
        item.effect in listOf("mat", "enchant") -> tr(lang, "仙材", "Mat")
        item.effect == "recipe" -> tr(lang, "丹方", "Rcp")
        item.effect == "blueprint" -> tr(lang, "图谱", "BP")
        item.effect == "hm" || item.id.contains("manual") -> tr(lang, "心诀", "Art")
        else -> tr(lang, "杂物", "Misc")
    }

    private val saveJson = Json { ignoreUnknownKeys = true; encodeDefaults = true }

    fun encodeSaveCode(state: GameState): String {
        val raw = saveJson.encodeToString(GameState.serializer(), state)
        return Base64.encodeToString(raw.toByteArray(StandardCharsets.UTF_8), Base64.NO_WRAP)
    }

    fun decodeSaveCode(code: String): GameState? = runCatching {
        val decoded = Base64.decode(code.trim(), Base64.DEFAULT)
        val raw = String(decoded, StandardCharsets.UTF_8)
        saveJson.decodeFromString(GameState.serializer(), raw)
    }.getOrNull()
}
