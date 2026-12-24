package com.example.ui

import com.example.game.*
import kotlin.math.floor
import kotlin.math.max
import kotlin.math.min
import kotlin.random.Random

// Sect extensions
fun GameViewModel.joinSect(sectId: String) {
    val sect = GameData.SECTS.find { it.id == sectId } ?: return
    if (s.realm < sect.needRealm) { addLog(tr(lang, "境界不足！需 ${GameData.REALMS[sect.needRealm].name}", "Realm too low!"), "danger"); return }
    sound.play("breakthrough", ui.value.isMuted)
    commit { it.copy(sect = sectId, sectRank = 0) }
    addLog(tr(lang, "拜入【${sect.name}】！", "Joined ${sect.name}!"), "success")
}

fun GameViewModel.leaveSect() {
    commit { p ->
        val oldSect = p.sect
        val clearedActive = p.activeSectTech?.let { id ->
            val meta = GameData.SECT_TECHNIQUES.find { it.id == id }
            if (meta != null && meta.sect == oldSect) null else id
        }
        p.copy(sect = null, sectRank = 0, sectContribute = 0, activeSectTech = clearedActive)
    }
    addLog(tr(lang, "退出宗门，重为散修。", "Left the sect."), "info")
}

fun GameViewModel.promoteSect() {
    val reqs = listOf(0, 200, 600, 1400, 3000)
    val next = s.sectRank + 1
    if (next >= reqs.size) return
    if (s.sectContribute < reqs[next]) { addLog(tr(lang, "宗门贡献不足 (${reqs[next]})。", "Need ${reqs[next]} contrib."), "danger"); return }
    sound.play("breakthrough", ui.value.isMuted)
    commit { it.copy(sectRank = next) }
    addLog(tr(lang, "晋升为【${I18n.sectRankLabel(lang, next)}】！", "Promoted to ${I18n.sectRankLabel(lang, next)}!"), "success")
}

fun GameViewModel.claimSectStipend() {
    if (s.sect == null || s.sectStipendCd > 0) return
    val gain = (120 + s.sectRank * 140 + s.realm * 25).toLong()
    sound.play("loot", ui.value.isMuted)
    commit { it.copy(stones = it.stones + gain, totalStones = it.totalStones + gain, sectStipendCd = 8) }
    addLog(tr(lang, "领取宗门俸禄灵石 +$gain。", "Claimed sect stipend: +$gain Stones."), "gold")
}

fun GameViewModel.donateSectStones(amount: Long) {
    if (s.sect == null || s.stones < amount) { addLog(tr(lang, "灵石不足。", "Not enough stones."), "danger"); return }
    val contrib = (amount / 4).toInt().coerceAtLeast(1)
    sound.play("loot", ui.value.isMuted)
    commit { it.copy(stones = it.stones - amount, sectContribute = it.sectContribute + contrib, sectDonateTotal = it.sectDonateTotal + amount) }
    addLog(tr(lang, "捐献 $amount 灵石，获贡献 +$contrib。", "Donated $amount stones: +$contrib Contrib."), "gold")
}

fun GameViewModel.doSectMission(m: MissionType) {
    if (s.sect == null) return
    if (s.exploreEnergy < m.energyCost) { addLog(tr(lang, "体力不足 ${m.energyCost}。", "Need ${m.energyCost} energy."), "danger"); return }
    sound.play("loot", ui.value.isMuted)
    val dmg = if (m.hpRisk > 0) Random.nextInt(m.hpRisk + 1) else 0
    advanceTime { p ->
        p.copy(
            exploreEnergy = p.exploreEnergy - m.energyCost,
            hp = max(10, p.hp - dmg),
            sectContribute = p.sectContribute + m.baseReward,
            sectMissions = p.sectMissions + 1,
            stones = p.stones + m.stoneReward,
            totalStones = p.totalStones + m.stoneReward,
            cult = p.cult + m.cultReward
        )
    }
    addLog(tr(lang, "完成【${m.name}】：贡献+${m.baseReward}、灵石+${m.stoneReward}、修为+${m.cultReward}。", "Completed ${m.name}!"), "success")
}

fun GameViewModel.trainSectTech(tech: SectTechnique) {
    if (tech.id in s.learnedSectTechs) {
        commit { it.copy(activeSectTech = tech.id) }
        addLog(tr(lang, "启用宗门秘术【${tech.name}】。", "Activated ${tech.name}."), "dao")
        return
    }
    if (s.sectContribute < tech.cost) { addLog(tr(lang, "贡献不足 (${tech.cost})。", "Need ${tech.cost} contrib."), "danger"); return }
    sound.play("breakthrough", ui.value.isMuted)
    commit { it.copy(sectContribute = it.sectContribute - tech.cost, learnedSectTechs = it.learnedSectTechs + tech.id, activeSectTech = tech.id) }
    addLog(tr(lang, "参悟秘术【${tech.name}】并已激活！", "Mastered ${tech.name}!"), "dao")
}

fun GameViewModel.buySectShopItem(entry: SectShopItem) {
    if (s.sectRank < entry.minRank) { addLog(tr(lang, "职位不足！", "Sect rank too low!"), "danger"); return }
    if (s.sectContribute < entry.cost) { addLog(tr(lang, "贡献不足！", "Insufficient contribution!"), "danger"); return }
    sound.play("loot", ui.value.isMuted)
    commit { it.copy(sectContribute = it.sectContribute - entry.cost, inv = addItemToInv(it.inv, entry.id, entry.quantity)) }
    addLog(tr(lang, "兑换【${entry.name}】×${entry.quantity}。", "Redeemed ${entry.name} ×${entry.quantity}."), "gold")
}

fun GameViewModel.claimSeasonalDecree(decreeId: String) {
    val d = SectSystems.getSeasonalDecrees(s.year, s.season).find { it.id == decreeId } ?: return
    val key = SectSystems.decreeSeasonKey(s)
    if (SectSystems.isDecreeClaimed(s, d)) return
    if (SectSystems.decreeProgress(s, d) < d.target) return
    sound.play("loot", ui.value.isMuted)
    commit { p ->
        val inv = d.itemId?.let { addItemToInv(p.inv, it, 1) } ?: p.inv
        p.copy(stones = p.stones + d.stones, totalStones = p.totalStones + d.stones, sectContribute = p.sectContribute + d.contribute, inv = inv, decreeSeasonKey = key, decreeClaimed = (if (p.decreeSeasonKey == key) p.decreeClaimed else emptyList()) + decreeId)
    }
    addLog(tr(lang, "✦ 领赏【${d.titleZh}】：灵石+${d.stones}、贡献+${d.contribute}。", "✦ Claimed ${d.titleEn}!"), "gold")
}

fun GameViewModel.claimAllSeasonalDecrees() {
    val key = SectSystems.decreeSeasonKey(s)
    val claimable = SectSystems.getClaimableDecrees(s)
    if (claimable.isEmpty()) return
    sound.play("loot", ui.value.isMuted)
    haptics.success(ui.value.isHapticsEnabled)
    val totalStones = claimable.sumOf { it.stones }
    val totalContrib = claimable.sumOf { it.contribute }
    commit { p ->
        var inv = p.inv
        claimable.forEach { d -> d.itemId?.let { inv = addItemToInv(inv, it, 1) } }
        val existingClaimed = if (p.decreeSeasonKey == key) p.decreeClaimed else emptyList()
        p.copy(
            stones = p.stones + totalStones,
            totalStones = p.totalStones + totalStones,
            sectContribute = p.sectContribute + totalContrib,
            inv = inv,
            decreeSeasonKey = key,
            decreeClaimed = (existingClaimed + claimable.map { it.id }).distinct()
        )
    }
    addLog(
        tr(lang, "✦ 一键领取 ${claimable.size} 项悬赏：灵石+$totalStones、贡献+$totalContrib。", "✦ Claimed ${claimable.size} decrees: +$totalStones Stones, +$totalContrib Contrib."),
        "gold"
    )
}

fun GameViewModel.openTournament() {
    if (s.sectCompetitionCd > 0) {
        addLog(tr(lang, "百宗大比休整中，还需 ${s.sectCompetitionCd} 回合。", "Tournament cooldown: ${s.sectCompetitionCd} turns left."), "info")
        return
    }
    val power = StatsCalc.calcAtk(s) * 2 + StatsCalc.calcDef(s) + StatsCalc.calcMaxHp(s) / 10
    val bracket = SectSystems.createBracket(power)
    setTournamentBracket(bracket)
    openModal(ActiveModal.TOURNAMENT)
}

fun GameViewModel.fightTournamentRound(stance: TournamentStance) {
    val cur = ui.value.tournamentBracket ?: return
    val next = SectSystems.resolveRound(cur, stance)
    sound.play(if (next.placement == "champion") "breakthrough" else "battle", ui.value.isMuted)
    setTournamentBracket(next)
    next.lastLogZh?.let { addLog(tr(lang, it, next.lastLogEn ?: it), "gold") }
    if (next.round == 3) {
        val rew = SectSystems.getTournamentReward(next.placement, s.realm)
        commit { p ->
            p.copy(
                stones = p.stones + rew.stones, totalStones = p.totalStones + rew.stones,
                sectContribute = p.sectContribute + rew.contribute, karma = p.karma + rew.karma,
                sectCompetitionCd = 8,
                tournamentWins = p.tournamentWins + if (next.placement == "champion") 1 else 0,
                inv = rew.oreId?.let { addItemToInv(p.inv, it, 1) } ?: p.inv
            )
        }
    }
}

// Alchemy extensions
fun GameViewModel.toggleAutoAlchemy() {
    commit { it.copy(autoAlchemy = !it.autoAlchemy) }
}

fun GameViewModel.upgradeFurnace() {
    val next = FurnaceSystem.getNextTier(s.furnaceLv) ?: return
    val hasOre = next.oreCost == null || countItem(next.oreCost.id) >= next.oreCost.qty
    if (s.stones < next.stoneCost || !hasOre) { addLog(tr(lang, "灵石或矿石不足。", "Insufficient stones or ore."), "danger"); return }
    sound.play("breakthrough", ui.value.isMuted)
    commit { p ->
        val inv = next.oreCost?.let { removeItemFromInv(p.inv, it.id, it.qty) } ?: p.inv
        p.copy(stones = p.stones - next.stoneCost, inv = inv, furnaceLv = next.lv)
    }
    addLog(tr(lang, "✦ 丹炉升阶为【${next.nameZh}】！", "✦ Upgraded to ${next.nameEn}!"), "success")
}

fun GameViewModel.brewPill(rcp: Recipe, qty: Int = 1) {
    val herbs = countItem("herb")
    val batches = min(qty, herbs / rcp.need)
    if (batches <= 0) { addLog(tr(lang, "灵草不足！需要 ${rcp.need} 株。", "Need ${rcp.need} herbs."), "danger"); return }
    val furnace = FurnaceSystem.getTier(s.furnaceLv)
    val rate = StatsCalc.calcAlchemyRate(s)
    var success = 0; var saved = 0; var mutated = 0
    var curInv = s.inv
    repeat(batches) {
        if (Random.nextDouble() < furnace.herbSaveChance) saved++ else curInv = removeItemFromInv(curInv, "herb", rcp.need)
        if (Random.nextDouble() < rate) {
            success++
            curInv = addItemToInv(curInv, rcp.result, rcp.yieldQty)
            val mut = FurnaceSystem.rollMutation(s.furnaceLv, StatsCalc.calcLuck(s), s.alchemyLv)
            if (mut.mutated && mut.bonusItemId != null) {
                mutated++
                curInv = addItemToInv(curInv, mut.bonusItemId, 1)
                addLog(tr(lang, "✧ 丹炉异变【${mut.labelZh}】！", "✧ ${mut.labelEn}!"), "dao")
            }
        }
    }
    sound.play(if (success > 0) "loot" else "fail", ui.value.isMuted)
    var unlockedNew = emptyList<String>()
    commit { p ->
        var exp = p.alchemyExp + success * 8 + batches * 2
        var lv = p.alchemyLv
        while (exp >= lv * 50 && lv < 10) { exp -= lv * 50; lv++ }
        val (syncedRecipes, newly) = CraftSourceGuide.unlockMilestoneRecipes(p.recipes, lv)
        unlockedNew = newly
        p.copy(inv = curInv, totalAlchemy = p.totalAlchemy + success, alchemyExp = exp, alchemyLv = lv, mutatedPills = p.mutatedPills + mutated, extremePills = p.extremePills + mutated, recipes = syncedRecipes)
    }
    unlockedNew.forEach { rId ->
        val rName = GameData.RECIPES.find { it.id == rId }?.name ?: rId
        addLog(tr(lang, "✦ 丹道精进，自动领悟【$rName】！", "✦ Alchemy mastery unlocked $rName!"), "dao")
    }
    bumpDecree("alchemy", success)
    addLog(tr(lang, "炼丹 $batches 炉：成丹 $success 次${if (saved > 0) "，省草 $saved 炉" else ""}。", "Brewed $batches: $success succeeded."), if (success > 0) "success" else "danger")
}

// Artifact Forge, Upgrade, Enchant, Reforge, Heavenly & Tribulation Weapons
fun GameViewModel.craftArtifact(bp: ArtifactBlueprint) {
    if (s.artifactLv < bp.minLevel) { addLog(tr(lang, "炼器等级不足 (Lv.${bp.minLevel})。", "Need Forge Lv.${bp.minLevel}."), "danger"); return }
    if (s.stones < bp.stoneCost || bp.materials.any { countItem(it.id) < it.qty }) { addLog(tr(lang, "灵石或灵矿不足！", "Insufficient stones or ores!"), "danger"); return }
    sound.play("breakthrough", ui.value.isMuted)
    commit { p ->
        var inv = p.inv
        bp.materials.forEach { inv = removeItemFromInv(inv, it.id, it.qty) }
        inv = addItemToInv(inv, bp.result, 1)
        var exp = p.artifactExp + 24
        var lv = p.artifactLv
        while (exp >= lv * 60 && lv < 10) { exp -= lv * 60; lv++ }
        val aff = if (p.itemAffixes[bp.result].isNullOrEmpty()) AffixData.rerollItemAffixes(emptyList(), null, ReforgeTier.STANDARD, 2) else p.itemAffixes[bp.result].orEmpty()
        p.copy(inv = inv, stones = p.stones - bp.stoneCost, totalForged = p.totalForged + 1, artifactExp = exp, artifactLv = lv, itemAffixes = p.itemAffixes + (bp.result to aff))
    }
    bumpDecree("forge")
    addLog(tr(lang, "⚒ 成功铸造【${GameData.ITEM_MAP[bp.result]?.name}】！", "⚒ Forged ${bp.name}!"), "gold")
}

fun GameViewModel.upgradeEquipment(itemId: String) {
    val curLv = s.equipLv[itemId] ?: 0
    if (curLv >= 15) {
        addLog(tr(lang, "该装备已强化至上限 (+15)。", "Gear already at max enhancement (+15)."), "info")
        return
    }
    val cost = (100 + curLv * 120).toLong()
    val matId = if (curLv >= 5) "stone_high" else "stone_up"
    if (s.stones < cost || countItem(matId) < 1) { addLog(tr(lang, "需 $cost 石 + ${GameData.ITEM_MAP[matId]?.name}×1。", "Need $cost stones + mat."), "danger"); return }
    sound.play("loot", ui.value.isMuted)
    commit { p ->
        val nextLv = p.equipLv + (itemId to curLv + 1)
        val (ea, ed, ehEf) = StatsCalc.computeEquipBonuses(p.equipped, nextLv)
        p.copy(stones = p.stones - cost, inv = removeItemFromInv(p.inv, matId, 1), equipLv = nextLv, eqAtk = ea, eqDef = ed, eqHp = ehEf.first, eqEff = ehEf.second)
    }
    addLog(tr(lang, "强化【${GameData.ITEM_MAP[itemId]?.name}】至 +${curLv + 1}！", "Enhanced to +${curLv + 1}!"), "success")
}

fun GameViewModel.enchantItem(itemId: String, kind: String) {
    if (countItem(kind) < 1) { addLog(tr(lang, "附魔材料不足！", "Missing enchant material!"), "danger"); return }
    val def = GameData.ITEM_MAP[itemId] ?: return
    val type = when (def.effect) { "atk" -> "攻击"; "def" -> "防御"; else -> "生命" }
    val bonus = (if (kind == "enchant_crystal") 25 else 10) + Random.nextInt(if (kind == "enchant_crystal") 30 else 12)
    sound.play("chime", ui.value.isMuted)
    commit { p -> p.copy(inv = removeItemFromInv(p.inv, kind, 1), enchantSlots = p.enchantSlots + (itemId to EnchantEntry(type, bonus))) }
    addLog(tr(lang, "附魔成功！【${def.name}】$type +$bonus。", "Enchanted: $type +$bonus!"), "dao")
}

fun GameViewModel.reforgeItem(itemId: String, tier: ReforgeTier, lockedIdx: Int?) {
    val (stoneCost, oreCost) = AffixData.getReforgeCost(tier, if (lockedIdx != null) 1 else 0)
    if (s.stones < stoneCost || (oreCost > 0 && countItem("ore_star_silver") < oreCost)) {
        addLog(tr(lang, "需 $stoneCost 石${if (oreCost > 0) " + 星辰银×$oreCost" else ""}。", "Insufficient reforge cost."), "danger"); return
    }
    val oldAff = s.itemAffixes[itemId] ?: emptyList()
    val newAff = AffixData.rerollItemAffixes(oldAff, lockedIdx, tier, 2)
    sound.play("chime", ui.value.isMuted)
    commit { p ->
        val inv = if (oreCost > 0) removeItemFromInv(p.inv, "ore_star_silver", oreCost) else p.inv
        p.copy(stones = p.stones - stoneCost, inv = inv)
    }
    setPendingReforge(PendingReforge(itemId, oldAff, newAff))
}

fun GameViewModel.acceptReforge() {
    val pr = ui.value.pendingReforge ?: return
    commit { p -> p.copy(itemAffixes = p.itemAffixes + (pr.itemId to pr.newAffixes)) }
    setPendingReforge(null)
    addLog(tr(lang, "已保留新词条！", "Kept new affixes!"), "success")
}

fun GameViewModel.rejectReforge() { setPendingReforge(null) }

fun GameViewModel.forgeHeavenlyWeapon(weaponId: String) {
    val w = ArtifactSets.HEAVENLY_WEAPONS.find { it.id == weaponId } ?: return
    if (weaponId in s.heavenlyWeapons) return
    if (s.artifactLv < w.minArtifactLv || s.stones < w.stoneCost || w.materials.any { countItem(it.id) < it.qty }) {
        addLog(tr(lang, "条件不足！需炼器 Lv.${w.minArtifactLv}、${w.stoneCost} 石及指定灵矿。", "Requirements not met."), "danger"); return
    }
    sound.play("breakthrough", ui.value.isMuted)
    commit { p ->
        var inv = p.inv
        w.materials.forEach { inv = removeItemFromInv(inv, it.id, it.qty) }
        p.copy(inv = inv, stones = p.stones - w.stoneCost, heavenlyWeapons = p.heavenlyWeapons + weaponId)
    }
    addLog(tr(lang, "✦✦✦ 铭魂天兵【${w.nameZh}】铸成！永久加成！✦✦✦", "✦ Forged ${w.nameEn}!"), "gold")
}

fun GameViewModel.buyTribulationWeapon(tw: TribulationWeapon) {
    if (s.tribulationWeapons[tw.id] == true) return
    if (s.stones < tw.price) { addLog(tr(lang, "灵石不足 (${tw.price})。", "Need ${tw.price} stones."), "danger"); return }
    sound.play("breakthrough", ui.value.isMuted)
    commit { p -> p.copy(stones = p.stones - tw.price, tribulationWeapons = p.tribulationWeapons + (tw.id to true)) }
    addLog(tr(lang, "购得本命神兵【${tw.name}】！", "Acquired ${tw.name}!"), "gold")
}

// Dao, Story & Spirit Treasures
fun GameViewModel.daoMeditate() {
    if (s.exploreEnergy < 10) { addLog(tr(lang, "体力不足 10。", "Need 10 energy."), "danger"); return }
    sound.play("chime", ui.value.isMuted)
    val gainCult = (80 + s.realm * 45 + s.wit * 12).toLong()
    advanceTime { p -> p.copy(daoComprehend = p.daoComprehend + 1, cult = p.cult + gainCult, exploreEnergy = p.exploreEnergy - 10) }
    addLog(tr(lang, "静观大道，悟道 +1，修为 +$gainCult。", "Insight +1, +$gainCult Cult."), "dao")
}

fun GameViewModel.lockDaoHeart(id: String) {
    val dh = GameData.DAO_HEART.find { it.id == id } ?: return
    sound.play("breakthrough", ui.value.isMuted)
    commit { p -> p.copy(daoHeart = id) }
    addLog(tr(lang, "确立本命道心【${dh.name}】！", "Set Dao Heart: ${dh.name}!"), "dao")
}

fun GameViewModel.harvestSpiritDew() {
    if (s.exploreEnergy < 15) { addLog(tr(lang, "体力不足 15。", "Need 15 energy."), "danger"); return }
    val si = GameData.SPIRIT_ITEMS.random()
    sound.play("loot", ui.value.isMuted)
    advanceTime { p -> p.copy(spiritItems = addItemToInv(p.spiritItems, si.id, 1), exploreEnergy = p.exploreEnergy - 15) }
    addLog(tr(lang, "寻获天地灵宝【${si.name}】！", "Found spirit treasure: ${si.name}!"), "gold")
}

fun GameViewModel.refineSpiritItem(id: String) {
    val def = GameData.SPIRIT_ITEMS.find { it.id == id } ?: return
    if ((s.spiritItems.find { it.id == id }?.qty ?: 0) <= 0) return
    sound.play("breakthrough", ui.value.isMuted)
    commit { p ->
        val nextS = removeItemFromInv(p.spiritItems, id, 1)
        when (def.effect) {
            "cult" -> p.copy(spiritItems = nextS, cult = p.cult + def.valAmount)
            "bone" -> p.copy(spiritItems = nextS, bone = p.bone + def.valAmount)
            "wit" -> p.copy(spiritItems = nextS, wit = p.wit + def.valAmount)
            "all" -> p.copy(spiritItems = nextS, bone = p.bone + 1, wit = p.wit + 1, luck = p.luck + 1)
            "hp" -> p.copy(spiritItems = nextS, spiritHpBonus = p.spiritHpBonus + def.valAmount)
            else -> p.copy(spiritItems = nextS, inv = addItemToInv(p.inv, "stone_up", 1))
        }
    }
    addLog(tr(lang, "炼化【${def.name}】！", "Refined ${def.name}!"), "dao")
}

fun GameViewModel.chooseStory(chapterId: String, choiceId: String) {
    val ch = StoryData.CHAPTERS.find { it.id == chapterId } ?: return
    val choice = ch.choices.find { it.id == choiceId } ?: return
    if (s.storyChoices.containsKey(chapterId)) return
    sound.play("breakthrough", ui.value.isMuted)
    commit { p ->
        val al = when (choice.alignment) {
            "righteous" -> p.storyAlignment.copy(righteous = p.storyAlignment.righteous + 1)
            "demonic" -> p.storyAlignment.copy(demonic = p.storyAlignment.demonic + 1)
            else -> p.storyAlignment.copy(free = p.storyAlignment.free + 1)
        }
        var inv = p.inv
        choice.reward.items.forEach { inv = addItemToInv(inv, it.id, it.qty) }
        val choices = p.storyChoices + (chapterId to choiceId)
        val ending = if (choices.size >= StoryData.CHAPTERS.size) StoryData.computeEnding(al) else null
        val unlocked = if (ending != null && ending.id !in p.unlockedEndings) p.unlockedEndings + ending.id else p.unlockedEndings
        p.copy(
            storyChoices = choices, storyAlignment = al,
            storyEndingId = ending?.id ?: p.storyEndingId, unlockedEndings = unlocked,
            stones = p.stones + choice.reward.stones + (ending?.reward?.stones ?: 0L),
            totalStones = p.totalStones + choice.reward.stones + (ending?.reward?.stones ?: 0L),
            cult = p.cult + choice.reward.cult,
            bone = p.bone + choice.reward.bone + (ending?.reward?.bone ?: 0),
            wit = p.wit + choice.reward.wit + (ending?.reward?.wit ?: 0),
            luck = p.luck + choice.reward.luck + (ending?.reward?.luck ?: 0),
            karma = p.karma + choice.reward.karma + (ending?.reward?.karma ?: 0),
            inv = inv
        )
    }
    addLog(tr(lang, choice.outcomeZh, choice.outcomeEn), "dao")
}

fun GameViewModel.chooseStorySub(chapterId: String, subId: String) {
    val sub = StoryData.SUB_ARCS[chapterId] ?: return
    val choice = sub.choices.find { it.id == subId } ?: return
    if (s.storySubChoices.containsKey(chapterId)) return
    sound.play("loot", ui.value.isMuted)
    commit { p ->
        var inv = p.inv
        choice.reward.items.forEach { inv = addItemToInv(inv, it.id, it.qty) }
        p.copy(storySubChoices = p.storySubChoices + (chapterId to subId), stones = p.stones + choice.reward.stones, totalStones = p.totalStones + choice.reward.stones, cult = p.cult + choice.reward.cult, bone = p.bone + choice.reward.bone, wit = p.wit + choice.reward.wit, luck = p.luck + choice.reward.luck, karma = p.karma + choice.reward.karma, inv = inv)
    }
    addLog(tr(lang, choice.outcomeZh, choice.outcomeEn), "dao")
}

// Companions & Pets
fun GameViewModel.chatCompanion(compId: String) {
    sound.play("click", ui.value.isMuted)
    commit { p -> p.copy(relations = p.relations.map { if (it.id == compId) it.copy(favor = min(100, it.favor + 4)) else it }) }
    addLog(tr(lang, "与仙友论道寒暄，好感 +4。", "Chatted warmly: Favor +4."), "info")
}

fun GameViewModel.toggleCompanion(compId: String) {
    sound.play("click", ui.value.isMuted)
    commit { p -> p.copy(activeCompanion = if (p.activeCompanion == compId) null else compId) }
}

fun GameViewModel.giftCompanion(compId: String, giftId: String) {
    val gift = CompanionSystem.GIFTS.find { it.id == giftId } ?: return
    if (gift.stoneCost != null && s.stones < gift.stoneCost) { addLog(tr(lang, "灵石不足！", "Not enough stones!"), "danger"); return }
    if (gift.stoneCost == null && countItem(giftId) <= 0) return
    val (gain, liked) = CompanionSystem.calcGiftFavor(compId, giftId)
    sound.play("loot", ui.value.isMuted)
    commit { p ->
        p.copy(
            stones = if (gift.stoneCost != null) p.stones - gift.stoneCost else p.stones,
            inv = if (gift.stoneCost == null) removeItemFromInv(p.inv, giftId, 1) else p.inv,
            relations = p.relations.map { if (it.id == compId) it.copy(favor = min(100, it.favor + gain)) else it }
        )
    }
    addLog(tr(lang, "赠礼${if (liked) "正中其好！" else "成功"} 好感 +$gain。", "Gift sent: Favor +$gain!"), "gold")
}

fun GameViewModel.dualCultivate(compId: String) {
    val comp = s.relations.find { it.id == compId } ?: return
    if (comp.favor < CompanionSystem.DUAL_CULT_MIN_FAVOR) { addLog(tr(lang, "好感不足 ${CompanionSystem.DUAL_CULT_MIN_FAVOR}。", "Favor too low."), "danger"); return }
    if (s.exploreEnergy < CompanionSystem.DUAL_CULT_ENERGY_COST) { addLog(tr(lang, "体力不足。", "Low energy."), "danger"); return }
    if ((s.dualCultCd[compId] ?: 0) > 0) { addLog(tr(lang, "双修调息冷却中。", "On cooldown."), "info"); return }
    val ev = CompanionSystem.generateDualCult(compId, comp.favor, s.realm)
    sound.play("breakthrough", ui.value.isMuted)
    commit { p ->
        p.copy(
            exploreEnergy = p.exploreEnergy - CompanionSystem.DUAL_CULT_ENERGY_COST,
            cult = p.cult + ev.cultGain, stones = p.stones + ev.stoneGain, totalStones = p.totalStones + ev.stoneGain,
            wit = p.wit + ev.witGain, luck = p.luck + ev.luckGain,
            dualCultCd = p.dualCultCd + (compId to CompanionSystem.DUAL_CULT_COOLDOWN),
            relations = p.relations.map { if (it.id == compId) it.copy(favor = min(100, it.favor + ev.favorGain)) else it }
        )
    }
    addLog(tr(lang, "✦ 【${ev.titleZh}】修为+${ev.cultGain}、灵石+${ev.stoneGain}、好感+${ev.favorGain}。", "✦ ${ev.titleEn}: +${ev.cultGain} Cult!"), "dao")
}

fun GameViewModel.buyPet(pt: PetType) {
    if (s.pets.any { it.id == pt.id } || s.stones < pt.price) { addLog(tr(lang, "灵石不足或已拥有。", "Cannot buy pet."), "danger"); return }
    sound.play("breakthrough", ui.value.isMuted)
    commit { p -> p.copy(stones = p.stones - pt.price, pets = p.pets + PetEntry(pt.id, 1, 0, 10), activePet = p.activePet ?: pt.id) }
    addLog(tr(lang, "契约灵宠【${pt.name}】！", "Bonded with ${pt.name}!"), "success")
}

fun GameViewModel.togglePetActive(petId: String) {
    commit { p -> p.copy(activePet = if (p.activePet == petId) null else petId) }
}

fun GameViewModel.feedPet(petId: String) {
    val food = listOf("pet_food", "pet_food_adv", "pet_food_myth").firstOrNull { countItem(it) > 0 } ?: run {
        addLog(tr(lang, "暂无灵兽丹！", "No beast pills!"), "danger"); return
    }
    val expGain = GameData.ITEM_MAP[food]?.valAmount?.toInt() ?: 30
    sound.play("loot", ui.value.isMuted)
    commit { p ->
        val nextPets = p.pets.map { pe ->
            if (pe.id != petId) pe else {
                var e = pe.exp + expGain; var lv = pe.lv
                while (e >= lv * 60 && lv < 20) { e -= lv * 60; lv++ }
                pe.copy(lv = lv, exp = e, affinity = min(100, pe.affinity + 5))
            }
        }
        p.copy(inv = removeItemFromInv(p.inv, food, 1), pets = nextPets)
    }
}

fun GameViewModel.evolvePet(baseId: String) {
    val evo = GameData.PET_EVOLUTIONS.find { it.id == baseId } ?: return
    val pe = s.pets.find { it.id == baseId } ?: return
    if (pe.lv < evo.reqLv || s.stones < evo.cost) { addLog(tr(lang, "需 Lv.${evo.reqLv} 与 ${evo.cost} 灵石。", "Requirements not met."), "danger"); return }
    sound.play("breakthrough", ui.value.isMuted)
    commit { p ->
        p.copy(stones = p.stones - evo.cost, pets = p.pets.map { if (it.id == baseId) it.copy(id = evo.next) else it }, activePet = if (p.activePet == baseId) evo.next else p.activePet)
    }
    addLog(tr(lang, "✦ 灵宠进阶为【${evo.name}】！", "✦ Pet evolved into ${evo.name}!"), "gold")
}

fun GameViewModel.startExpedition(petId: String, route: ExpeditionRoute) {
    val pe = s.pets.find { it.id == petId } ?: return
    if (pe.lv < route.minLv) { addLog(tr(lang, "灵宠等级不足 (Lv.${route.minLv})。", "Pet level too low."), "danger"); return }
    if (s.petExpeditions.any { it.petId == petId }) return
    val now = System.currentTimeMillis()
    sound.play("click", ui.value.isMuted)
    commit { p -> p.copy(petExpeditions = p.petExpeditions + ActivePetExpedition(petId, route.id, now, now + route.durationMs)) }
    addLog(tr(lang, "派遣灵宠前往【${route.nameZh}】。", "Sent pet to ${route.nameEn}."), "info")
}

fun GameViewModel.claimExpedition(petId: String) {
    val exp = s.petExpeditions.find { it.petId == petId } ?: return
    if (System.currentTimeMillis() < exp.endTime) return
    val route = ExpeditionData.ROUTES.find { it.id == exp.routeId } ?: return
    val stones = (route.stonesMin + Random.nextInt(route.stonesMax - route.stonesMin + 1)).toLong()
    sound.play("loot", ui.value.isMuted)
    commit { p ->
        var inv = p.inv
        route.rewards.forEach { r ->
            if (Random.nextDouble() <= r.chance) inv = addItemToInv(inv, r.id, r.min + Random.nextInt(r.max - r.min + 1))
        }
        p.copy(stones = p.stones + stones, totalStones = p.totalStones + stones, inv = inv, petExpeditions = p.petExpeditions.filterNot { it.petId == petId })
    }
    addLog(tr(lang, "灵宠远征归来！获灵石 +$stones 及奇珍。", "Expedition returned: +$stones Stones!"), "gold")
}

// Achievements & Reincarnation
fun GameViewModel.isAchDone(id: String): Boolean = id in s.achieved || when (id) {
    "first_break" -> s.realm >= 1
    "foundation" -> s.realm >= 6
    "golden" -> s.realm >= 10
    "battle_10" -> s.battleWins >= 10
    "battle_50" -> s.battleWins >= 50
    "rich" -> s.stones >= 3000
    "sect_join" -> s.sect != null
    "sect_rank" -> s.sectRank >= 2
    "alchemy_10" -> s.totalAlchemy >= 10
    "alchemy_50" -> s.totalAlchemy >= 50
    "artifact_5" -> s.totalForged >= 5
    "artifact_20" -> s.totalForged >= 20
    "zone_master" -> s.zonesCleared >= 4
    "explorer" -> s.zonesCleared >= 1
    "dao_init" -> s.daoComprehend >= 3
    "form_master" -> s.activeFormations.size >= 4
    "pet_master" -> s.pets.any { StatsCalc.isEvolvedPet(it.id) }
    "treasure_hunter" -> {
        val rareIds = setOf("sword_gold", "sword_ancient", "armor_spirit", "ring", "ring_adv", "ring_void", "sword_flame_gold", "armor_flame_gold", "sword_void_jade", "armor_void_jade")
        s.inv.any { it.qty > 0 && it.id in rareIds } || ArtifactSets.equippedIds(s.equipped).any { it in rareIds }
    }
    "seclude_10" -> s.totalSeclude >= 10
    "elixir" -> s.extremePills >= 1 || s.mutatedPills >= 1
    "legendary" -> s.realm >= 16
    "immortal" -> s.realm >= 21
    else -> false
}

fun GameViewModel.claimAchievement(id: String, reward: Int) {
    if (!isAchDone(id) || id in s.claimedAchievements) return
    sound.play("loot", ui.value.isMuted)
    commit { p -> p.copy(stones = p.stones + reward, totalStones = p.totalStones + reward, claimedAchievements = p.claimedAchievements + id, achieved = if (id in p.achieved) p.achieved else p.achieved + id) }
}

fun GameViewModel.claimableAchievements(): List<Achievement> =
    GameData.ACHIEVEMENTS.filter { isAchDone(it.id) && it.id !in s.claimedAchievements }

fun GameViewModel.claimAllAchievements() {
    val claimable = claimableAchievements()
    if (claimable.isEmpty()) return
    val total = claimable.sumOf { it.reward }.toLong()
    sound.play("breakthrough", ui.value.isMuted)
    val claimIds = claimable.map { it.id }
    commit { p ->
        p.copy(
            stones = p.stones + total,
            totalStones = p.totalStones + total,
            claimedAchievements = (p.claimedAchievements + claimIds).distinct(),
            achieved = (p.achieved + claimIds).distinct()
        )
    }
    addLog(tr(lang, "一键领取 ${claimable.size} 项成就，灵石 +$total！", "Claimed ${claimable.size} achievements (+$total)!"), "gold")
}

fun GameViewModel.buyKarmaPerk(perk: KarmaPerk) {
    val lv = s.karmaPerks[perk.id] ?: 0
    if (lv >= perk.maxLv) return
    val cost = perk.baseCost + lv * perk.costStep
    if (s.karma < cost) { addLog(tr(lang, "功德不足 ($cost)。", "Need $cost Karma."), "danger"); return }
    sound.play("chime", ui.value.isMuted)
    commit { p -> p.copy(karma = p.karma - cost, karmaPerks = p.karmaPerks + (perk.id to lv + 1)) }
}

fun GameViewModel.rerollSpiritualRoot() {
    val cost = RootsData.ROOT_REROLL_KARMA_COST
    if (s.karma < cost) { addLog(tr(lang, "洗灵根需 $cost 功德。", "Need $cost Karma."), "danger"); return }
    val nextRoot = RootsData.rollSpiritualRoot(s.reincarnations)
    sound.play("breakthrough", ui.value.isMuted)
    commit { p -> p.copy(karma = p.karma - cost, spiritualRoot = nextRoot) }
    val meta = RootsData.getRootMeta(nextRoot)
    addLog(tr(lang, "✦ 重塑灵根为【${meta.nameZh}】！", "✦ Reroll: ${meta.nameEn}!"), "dao")
}

fun GameViewModel.performReincarnation() {
    val gain = StatsCalc.calcReincarnationKarma(s)
    if (gain <= 0) return
    val prev = s
    val startLv = prev.karmaPerks["karma_start"] ?: 0
    val keepHighRoot = prev.spiritualRoot?.tier in setOf("mythic", "epic")
    val nextRoot = if (keepHighRoot) prev.spiritualRoot else RootsData.rollSpiritualRoot(prev.reincarnations + 1)
    val next = GameState(
        reincarnations = prev.reincarnations + 1,
        karma = prev.karma + gain,
        karmaPerks = prev.karmaPerks,
        spiritualRoot = nextRoot,
        unlockedEndings = prev.unlockedEndings,
        heavenlyWeapons = prev.heavenlyWeapons,
        stones = 120L + startLv * 500L,
        totalStones = 120L + startLv * 500L,
        inv = listOf(InvEntry("pill_basic", 2), InvEntry("herb", 3 + startLv * 5), InvEntry("ore_cold_iron", 2), InvEntry("stone_up", 1)),
        claimedAchievements = prev.claimedAchievements,
        achieved = prev.achieved
    )
    sound.play("breakthrough", ui.value.isMuted)
    commit { next }
    closeModal()
    addLog(tr(lang, "✦ 轮回转世！第 ${next.reincarnations + 1} 世开启，获因果功德 +$gain。", "✦ Reincarnated! Life #${next.reincarnations + 1}, +$gain Karma."), "dao")
}
