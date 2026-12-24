package com.example.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.example.R
import com.example.game.*
import com.example.ui.*
import com.example.ui.components.*
import com.example.ui.theme.InkColors

@Composable
fun ArtifactsScreen(ui: GameUiState, vm: GameViewModel, modifier: Modifier = Modifier) {
    val s = ui.game
    val lang = ui.lang
    var subTab by remember { mutableIntStateOf(0) }
    var selectedReforgeId by remember { mutableStateOf<String?>(null) }
    var lockedIdx by remember { mutableStateOf<Int?>(null) }
    var reforgeTier by remember { mutableStateOf(ReforgeTier.STANDARD) }

    val equippedList = listOfNotNull(s.equipped.weapon, s.equipped.armor, s.equipped.ring, s.equipped.accessory)
    val gearInBag = s.inv.mapNotNull { GameData.ITEM_MAP[it.id] }.filter { it.effect in listOf("atk", "def", "hp", "eff") }.map { it.id }
    val allGear = (equippedList + gearInBag).distinct()

    LazyColumn(
        modifier = modifier.fillMaxSize(),
        contentPadding = PaddingValues(14.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            RealmBanner(
                imageRes = R.drawable.ink_artifact_forge,
                title = tr(lang, "炼器神坊", "Artifact Forge"),
                subtitle = tr(
                    lang,
                    "炼器 Lv.${s.artifactLv} · 铸造 ${s.totalForged} · 天兵 ${s.heavenlyWeapons.size}/${ArtifactSets.HEAVENLY_WEAPONS.size}",
                    "Forge Lv.${s.artifactLv} · Crafted ${s.totalForged} · Relics ${s.heavenlyWeapons.size}"
                ),
                sealChar = "器"
            )
        }

        // Material strip
        item {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                listOf("ore_cold_iron" to "寒铁", "ore_star_silver" to "星银", "ore_flame_gold" to "赤金", "ore_void_jade" to "虚晶", "stone_up" to "精铁").forEach { (id, lbl) ->
                    StatMiniChip(lbl, "${s.inv.find { it.id == id }?.qty ?: 0}", InkColors.BronzeDark, Modifier.weight(1f))
                }
            }
        }

        item {
            SubTabRow(
                labels = listOf(tr(lang, "锻造", "Forge"), tr(lang, "强化", "Enhance"), tr(lang, "洗炼", "Reforge"), tr(lang, "套装", "Sets"), tr(lang, "神兵", "Relics")),
                selectedIndex = subTab,
                onSelect = { subTab = it },
                testTagPrefix = "artifact_subtab"
            )
        }

        when (subTab) {
            0 -> items(GameData.ARTIFACT_BLUEPRINTS) { bp ->
                val canLv = s.artifactLv >= bp.minLevel
                val missingMat = bp.materials.firstOrNull { (s.inv.find { e -> e.id == it.id }?.qty ?: 0) < it.qty }
                val canPay = s.stones >= bp.stoneCost && missingMat == null
                val matText = bp.materials.joinToString(" · ") { "${GameData.ITEM_MAP[it.id]?.name ?: it.id}×${it.qty}" }
                val bpSource = CraftSourceGuide.blueprintSource(bp)
                val matHint = missingMat?.let { CraftSourceGuide.materialSource(it.id) }
                InkCard(contentPadding = PaddingValues(12.dp)) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(bp.name, style = MaterialTheme.typography.titleSmall, color = InkColors.Ink)
                            Text(bp.desc, style = MaterialTheme.typography.bodySmall, color = InkColors.InkMuted)
                            Text(
                                tr(lang, "需 Lv.${bp.minLevel} · ${bp.stoneCost}石 · $matText", "Lv.${bp.minLevel} · ${bp.stoneCost} · $matText"),
                                style = MaterialTheme.typography.labelSmall,
                                color = if (canLv && canPay) InkColors.JadeText else InkColors.InkFaint
                            )
                            Spacer(Modifier.height(3.dp))
                            if (matHint != null && missingMat != null) {
                                val mName = GameData.ITEM_MAP[missingMat.id]?.name ?: missingMat.id
                                Text(
                                    tr(lang, "缺【$mName】来源：${matHint.textZh}", "Need $mName: ${matHint.textEn}"),
                                    style = MaterialTheme.typography.labelSmall,
                                    color = InkColors.BronzeDark
                                )
                            } else {
                                Text(
                                    tr(lang, bpSource.textZh, bpSource.textEn),
                                    style = MaterialTheme.typography.labelSmall,
                                    color = InkColors.InkFaint
                                )
                            }
                        }
                        Spacer(Modifier.width(8.dp))
                        if (canLv && canPay) {
                            InkActionButton(tr(lang, "锻造", "Forge"), { vm.craftArtifact(bp) }, primary = true, tint = InkColors.Seal)
                        } else if (matHint != null && matHint.shortcut != SourceShortcut.NONE) {
                            InkActionButton(tr(lang, matHint.shortcutZh, matHint.shortcutEn), { vm.openSourceShortcut(matHint.shortcut) }, tint = InkColors.Bronze)
                        } else {
                            InkActionButton(tr(lang, "锻造", "Forge"), { vm.craftArtifact(bp) }, enabled = false, tint = InkColors.Seal)
                        }
                    }
                }
            }
            1 -> if (allGear.isEmpty()) {
                item { InkCard { Text(tr(lang, "暂无装备可强化或附魔。", "No gear to enhance."), color = InkColors.InkMuted) } }
            } else items(allGear) { itemId ->
                val def = GameData.ITEM_MAP[itemId] ?: return@items
                val lv = s.equipLv[itemId] ?: 0
                val ench = s.enchantSlots[itemId]
                val cost = 100 + lv * 120
                InkCard(contentPadding = PaddingValues(12.dp)) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Column(modifier = Modifier.weight(1f)) {
                            Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                                Text("${I18n.itemName(lang, itemId, def.name)} +$lv", style = MaterialTheme.typography.titleSmall, color = InkColors.Ink)
                                if (itemId in equippedList) InkBadge(tr(lang, "穿戴中", "Equipped"), InkColors.JadeSoftBg, InkColors.JadeDark, InkColors.Jade)
                            }
                            Text(
                                I18n.itemDesc(lang, itemId, def.desc) + (ench?.let { " · 附魔:${it.type}+${it.bonus}" } ?: ""),
                                style = MaterialTheme.typography.bodySmall,
                                color = InkColors.InkMuted
                            )
                            Text(tr(lang, "强化费用：$cost 石", "Cost: $cost Stones"), style = MaterialTheme.typography.labelSmall, color = InkColors.BronzeDark)
                        }
                    }
                    Spacer(Modifier.height(8.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                        InkActionButton(tr(lang, "强化 +1", "Enhance"), { vm.upgradeEquipment(itemId) }, primary = true, tint = InkColors.Bronze, modifier = Modifier.weight(1f))
                        InkActionButton(tr(lang, "附魔石", "Stone"), { vm.enchantItem(itemId, "enchant_stone") }, enabled = (s.inv.find { it.id == "enchant_stone" }?.qty ?: 0) > 0, tint = InkColors.Plum, modifier = Modifier.weight(0.9f))
                        InkActionButton(tr(lang, "附魔晶", "Crystal"), { vm.enchantItem(itemId, "enchant_crystal") }, enabled = (s.inv.find { it.id == "enchant_crystal" }?.qty ?: 0) > 0, tint = InkColors.Seal, modifier = Modifier.weight(0.9f))
                    }
                }
            }
            2 -> {
                item {
                    val activeId = selectedReforgeId?.takeIf { it in allGear } ?: allGear.firstOrNull()
                    if (activeId == null) {
                        InkCard { Text(tr(lang, "暂无装备可洗炼词条。", "No gear to reforge."), color = InkColors.InkMuted) }
                    } else {
                        val affixes = s.itemAffixes[activeId] ?: emptyList()
                        val (sc, oc) = AffixData.getReforgeCost(reforgeTier, if (lockedIdx != null) 1 else 0)
                        InkCard {
                            Text(tr(lang, "选择装备洗炼词条", "Select Gear to Reforge"), style = MaterialTheme.typography.titleSmall, color = InkColors.Ink)
                            Spacer(Modifier.height(6.dp))
                            Row(
                                modifier = Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()),
                                horizontalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                allGear.forEach { id ->
                                    val sel = id == activeId
                                    FilterChip(
                                        selected = sel,
                                        onClick = { selectedReforgeId = id; lockedIdx = null },
                                        label = { Text(I18n.itemName(lang, id, GameData.ITEM_MAP[id]?.name ?: id), maxLines = 1) },
                                        modifier = Modifier.heightIn(min = 48.dp)
                                    )
                                }
                            }
                            Spacer(Modifier.height(10.dp))
                            if (affixes.isEmpty()) {
                                Text(tr(lang, "当前无词条，点击下方洗炼首次生成 2 条灵韵词条。", "No affixes yet. Reforge to roll 2."), style = MaterialTheme.typography.bodySmall, color = InkColors.InkMuted)
                            } else {
                                affixes.forEachIndexed { idx, ax ->
                                    val locked = lockedIdx == idx
                                    Surface(
                                        modifier = Modifier.fillMaxWidth().padding(vertical = 3.dp).clickable { lockedIdx = if (locked) null else idx },
                                        shape = RoundedCornerShape(8.dp),
                                        color = if (locked) InkColors.BronzeSoftBg else InkColors.CardSoft,
                                        border = BorderStroke(1.dp, if (locked) InkColors.Bronze else InkColors.BorderSoft)
                                    ) {
                                        Row(modifier = Modifier.padding(10.dp), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                            Text("[${AffixData.rarityLabel(ax.rarity, lang)}] ${AffixData.formatAffix(ax, lang)}", style = MaterialTheme.typography.bodySmall, fontWeight = FontWeight.SemiBold, color = InkColors.Ink)
                                            Icon(if (locked) Icons.Rounded.Lock else Icons.Rounded.LockOpen, contentDescription = "Lock", tint = if (locked) InkColors.BronzeDark else InkColors.InkFaint, modifier = Modifier.size(18.dp))
                                        }
                                    }
                                }
                            }
                            Spacer(Modifier.height(10.dp))
                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                FilterChip(selected = reforgeTier == ReforgeTier.STANDARD, onClick = { reforgeTier = ReforgeTier.STANDARD }, label = { Text(tr(lang, "普通洗炼", "Standard")) }, modifier = Modifier.heightIn(min = 48.dp))
                                FilterChip(selected = reforgeTier == ReforgeTier.STAR, onClick = { reforgeTier = ReforgeTier.STAR }, label = { Text(tr(lang, "星辰洗炼", "Starlight")) }, modifier = Modifier.heightIn(min = 48.dp))
                            }
                            Spacer(Modifier.height(8.dp))
                            InkActionButton(
                                text = tr(lang, "洗炼 ($sc 石${if (oc > 0) " + 星银×$oc" else ""})", "Reforge ($sc)"),
                                onClick = { vm.reforgeItem(activeId, reforgeTier, lockedIdx) },
                                primary = true,
                                tint = InkColors.Plum,
                                modifier = Modifier.fillMaxWidth()
                            )
                        }
                        ui.pendingReforge?.let { pr ->
                            Spacer(Modifier.height(10.dp))
                            InkCard(borderColor = InkColors.Plum, containerColor = InkColors.CardSoft) {
                                Text(tr(lang, "新词条结果", "New Affix Roll"), style = MaterialTheme.typography.titleSmall, color = InkColors.Plum)
                                Spacer(Modifier.height(6.dp))
                                pr.newAffixes.forEach { ax ->
                                    Text("• [${AffixData.rarityLabel(ax.rarity, lang)}] ${AffixData.formatAffix(ax, lang)}", style = MaterialTheme.typography.bodyMedium, color = InkColors.JadeDark)
                                }
                                Spacer(Modifier.height(10.dp))
                                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                    InkActionButton(tr(lang, "保留新词条", "Keep New"), { vm.acceptReforge() }, primary = true, tint = InkColors.Jade, modifier = Modifier.weight(1f))
                                    InkActionButton(tr(lang, "放弃", "Discard"), { vm.rejectReforge() }, tint = InkColors.Seal, modifier = Modifier.weight(1f))
                                }
                            }
                        }
                    }
                }
            }
            3 -> {
                items(ArtifactSets.SETS) { set ->
                    val eqIds = ArtifactSets.equippedIds(s.equipped)
                    val ownedCount = set.pieces.count { it in eqIds }
                    val active = ownedCount >= 2
                    InkCard(borderColor = if (active) InkColors.Bronze else InkColors.Border) {
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                            Text(tr(lang, set.nameZh, set.nameEn), style = MaterialTheme.typography.titleSmall, color = InkColors.Ink)
                            InkBadge("$ownedCount / ${set.pieces.size}", if (active) InkColors.BronzeSoftBg else InkColors.ParchmentChip, if (active) InkColors.BronzeDark else InkColors.InkMuted)
                        }
                        Spacer(Modifier.height(4.dp))
                        Text(tr(lang, "2件套：${set.bonus2Zh}", "2pc: ${set.bonus2En}"), style = MaterialTheme.typography.bodySmall, color = if (active) InkColors.JadeText else InkColors.InkMuted)
                        Text(set.pieces.joinToString(" · ") { GameData.ITEM_MAP[it]?.name ?: it }, style = MaterialTheme.typography.labelSmall, color = InkColors.InkFaint)
                    }
                }
                items(ArtifactSets.HEAVENLY_WEAPONS) { w ->
                    val forged = w.id in s.heavenlyWeapons
                    val missingOre = w.materials.firstOrNull { (s.inv.find { e -> e.id == it.id }?.qty ?: 0) < it.qty }
                    val matHint = missingOre?.let { CraftSourceGuide.materialSource(it.id) }
                    InkCard(borderColor = if (forged) InkColors.Bronze else InkColors.Border) {
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text(tr(lang, w.nameZh, w.nameEn), style = MaterialTheme.typography.titleSmall, color = InkColors.BronzeDark)
                                Text(tr(lang, w.descZh, w.descEn), style = MaterialTheme.typography.bodySmall, color = InkColors.InkMuted)
                                Text("ATK+${w.atkBonus} DEF+${w.defBonus} HP+${w.hpBonus} Cult+${(w.cultPct * 100).toInt()}%", style = MaterialTheme.typography.labelSmall, color = InkColors.JadeText)
                                if (!forged && missingOre != null && matHint != null) {
                                    val oreName = GameData.ITEM_MAP[missingOre.id]?.name ?: missingOre.id
                                    Text(
                                        tr(lang, "缺【$oreName】· ${matHint.textZh}", "Need $oreName · ${matHint.textEn}"),
                                        style = MaterialTheme.typography.labelSmall,
                                        color = InkColors.BronzeDark
                                    )
                                }
                            }
                            Spacer(Modifier.width(8.dp))
                            if (forged) InkBadge(tr(lang, "已铭魂", "Forged"), InkColors.BronzeSoftBg, InkColors.BronzeDark, InkColors.Bronze)
                            else InkActionButton(tr(lang, "铸造\n${w.stoneCost}", "Forge"), { vm.forgeHeavenlyWeapon(w.id) }, primary = true, tint = InkColors.Bronze)
                        }
                    }
                }
            }
            4 -> items(GameData.TRIBULATION_WEAPONS) { tw ->
                val owned = s.tribulationWeapons[tw.id] == true
                InkCard(borderColor = if (owned) InkColors.Seal else InkColors.Border) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(tw.name, style = MaterialTheme.typography.titleSmall, color = InkColors.Ink)
                            Text(tw.desc, style = MaterialTheme.typography.bodySmall, color = InkColors.InkMuted)
                            Text("ATK+${tw.atk} DEF+${tw.def} HP+${tw.hp} · 渡劫/破境+3%", style = MaterialTheme.typography.labelSmall, color = InkColors.SealText)
                        }
                        Spacer(Modifier.width(8.dp))
                        if (owned) InkBadge(tr(lang, "已拥有", "Owned"), InkColors.SealTint, InkColors.SealText, InkColors.Seal)
                        else InkActionButton(tr(lang, "${tw.price}石", "${tw.price}"), { vm.buyTribulationWeapon(tw) }, enabled = s.stones >= tw.price, primary = true, tint = InkColors.Seal)
                    }
                }
            }
        }
    }
}
