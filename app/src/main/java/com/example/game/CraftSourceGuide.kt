package com.example.game

enum class SourceShortcut { NONE, SHOP, SECT_SHOP, ADVENTURE, CULTIVATE }

data class SourceHint(
    val textZh: String,
    val textEn: String,
    val shortcut: SourceShortcut = SourceShortcut.NONE,
    val shortcutZh: String = "",
    val shortcutEn: String = ""
)

/**
 * Resolves accurate acquisition guidance for alchemy recipes, forging blueprints, and crafting materials.
 * Also defines alchemy-level milestone unlocks for recipes that have no scroll item.
 */
object CraftSourceGuide {
    val ALCHEMY_LEVEL_UNLOCKS: Map<String, Int> = mapOf(
        "rcp_herb_adv" to 2,
        "rcp_pill_qi" to 2,
        "rcp_pill_body" to 3,
        "rcp_pill_trib" to 4,
        "rcp_pill_soul" to 5
    )

    fun unlockMilestoneRecipes(currentRecipes: List<String>, alchemyLv: Int): Pair<List<String>, List<String>> {
        val next = currentRecipes.toMutableList()
        val newlyUnlocked = mutableListOf<String>()
        ALCHEMY_LEVEL_UNLOCKS.forEach { (rcpId, reqLv) ->
            if (alchemyLv >= reqLv && rcpId !in next) {
                next.add(rcpId)
                newlyUnlocked.add(rcpId)
            }
        }
        return next to newlyUnlocked
    }

    fun recipeSource(rcp: Recipe): SourceHint {
        val lvReq = ALCHEMY_LEVEL_UNLOCKS[rcp.id]
        if (lvReq != null) {
            return SourceHint(
                textZh = "炼丹达到 Lv.$lvReq 时自动领悟",
                textEn = "Auto-unlocks at Alchemy Lv.$lvReq",
                shortcut = SourceShortcut.NONE
            )
        }
        val scroll = GameData.ITEMS.find { it.effect == "recipe" && it.recipeId == rcp.id }
        if (scroll != null) {
            return SourceHint(
                textZh = "坊市购买【${scroll.name}】(${scroll.price}石) 后于背包研习",
                textEn = "Buy ${scroll.name} (${scroll.price} stones) in Shop & learn",
                shortcut = SourceShortcut.SHOP,
                shortcutZh = "去坊市",
                shortcutEn = "Shop"
            )
        }
        return SourceHint(
            textZh = "初始掌握或通过奇遇领悟",
            textEn = "Starter recipe or random encounter",
            shortcut = SourceShortcut.NONE
        )
    }

    fun blueprintSource(bp: ArtifactBlueprint): SourceHint {
        val scroll = GameData.ITEMS.find { it.effect == "blueprint" && it.blueprintId == bp.id }
        val zoneDrops = scroll?.let { sc ->
            GameData.ZONES.filter { z -> z.loot.any { it.id == sc.id } }.map { it.name }
        }.orEmpty()
        val inSectShop = scroll?.let { sc -> GameData.SECT_SHOP_ITEMS.any { it.id == sc.id } } ?: false

        if (bp.minLevel <= 1 && scroll == null) {
            return SourceHint(
                textZh = "基础锻造图谱，集齐灵矿即可铸造",
                textEn = "Starter blueprint — gather ores to forge",
                shortcut = SourceShortcut.ADVENTURE,
                shortcutZh = "去秘境",
                shortcutEn = "Realms"
            )
        }
        if (zoneDrops.isNotEmpty()) {
            val zNames = zoneDrops.joinToString(" / ")
            return SourceHint(
                textZh = "图谱来源：$zNames · 亦可在坊市购得",
                textEn = "Drops in $zNames or buy in Shop",
                shortcut = SourceShortcut.ADVENTURE,
                shortcutZh = "去历练",
                shortcutEn = "Realms"
            )
        }
        if (inSectShop) {
            return SourceHint(
                textZh = "图谱来源：宗门宝库兑换 · 亦可在坊市购得",
                textEn = "Redeem in Sect Shop or buy in Market",
                shortcut = SourceShortcut.SECT_SHOP,
                shortcutZh = "宗门库",
                shortcutEn = "Sect"
            )
        }
        return if (scroll != null) {
            SourceHint(
                textZh = "坊市购得【${scroll.name}】(${scroll.price}石)",
                textEn = "Available in Shop (${scroll.price} stones)",
                shortcut = SourceShortcut.SHOP,
                shortcutZh = "去坊市",
                shortcutEn = "Shop"
            )
        } else {
            SourceHint(
                textZh = "秘境历练与坊市获取材料后铸造",
                textEn = "Gather materials in Realms or Shop",
                shortcut = SourceShortcut.ADVENTURE,
                shortcutZh = "去秘境",
                shortcutEn = "Realms"
            )
        }
    }

    fun materialSource(itemId: String): SourceHint {
        val partsZh = mutableListOf<String>()
        val partsEn = mutableListOf<String>()
        var shortcut = SourceShortcut.ADVENTURE
        var scZh = "去秘境"
        var scEn = "Realms"

        when (itemId) {
            "herb", "herb_adv" -> {
                partsZh.add("修炼页采药")
                partsEn.add("Gather Herbs")
                shortcut = SourceShortcut.CULTIVATE
                scZh = "去采药"
                scEn = "Gather"
            }
            "ore_cold_iron", "stone_up", "stone_high" -> {
                partsZh.add("修炼页挖矿")
                partsEn.add("Mine Veins")
                shortcut = SourceShortcut.CULTIVATE
                scZh = "去挖矿"
                scEn = "Mine"
            }
            "ore_star_silver" -> {
                partsZh.add("妖塔每5层妖王")
                partsEn.add("Tower Boss (F5+)")
            }
        }

        val zones = GameData.ZONES.filter { z -> z.loot.any { it.id == itemId } }.map { it.name }
        if (zones.isNotEmpty()) {
            val zShort = zones.take(2).joinToString("/")
            partsZh.add(zShort)
            partsEn.add(zShort)
        }
        val inSect = GameData.SECT_SHOP_ITEMS.any { it.id == itemId }
        if (inSect) {
            partsZh.add("宗门宝库")
            partsEn.add("Sect Shop")
            if (partsZh.size == 1) {
                shortcut = SourceShortcut.SECT_SHOP
                scZh = "宗门库"
                scEn = "Sect"
            }
        }
        val inShop = GameData.ITEMS.any { it.id == itemId }
        if (inShop) {
            partsZh.add("坊市")
            partsEn.add("Shop")
            if (partsZh.size == 1) {
                shortcut = SourceShortcut.SHOP
                scZh = "去坊市"
                scEn = "Shop"
            }
        }

        if (partsZh.isEmpty()) {
            return SourceHint("秘境历练与坊市获取", "Realms & Market", SourceShortcut.ADVENTURE, "去历练", "Realms")
        }
        return SourceHint(
            textZh = partsZh.joinToString(" · "),
            textEn = partsEn.joinToString(" · "),
            shortcut = shortcut,
            shortcutZh = scZh,
            shortcutEn = scEn
        )
    }
}
