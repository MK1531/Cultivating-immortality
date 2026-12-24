package com.example.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.*
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.example.R
import com.example.game.*
import com.example.ui.*
import com.example.ui.components.*
import com.example.ui.theme.InkColors
import kotlin.math.roundToInt

@Composable
fun AlchemyScreen(ui: GameUiState, vm: GameViewModel, modifier: Modifier = Modifier) {
    val s = ui.game
    val lang = ui.lang
    val furnace = FurnaceSystem.getTier(s.furnaceLv)
    val nextFurnace = FurnaceSystem.getNextTier(s.furnaceLv)
    val herbs = s.inv.find { it.id == "herb" }?.qty ?: 0

    LazyColumn(
        modifier = modifier.fillMaxSize(),
        contentPadding = PaddingValues(14.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            RealmBanner(
                imageRes = R.drawable.ink_alchemy_furnace,
                title = tr(lang, "丹房炉火", "Alchemy Sanctum"),
                subtitle = tr(
                    lang,
                    "炼丹 Lv.${s.alchemyLv} · 灵草 ×$herbs · 成丹 ${s.totalAlchemy} · 异变 ${s.mutatedPills}",
                    "Alchemy Lv.${s.alchemyLv} · Herbs ×$herbs · Brewed ${s.totalAlchemy}"
                ),
                sealChar = "丹"
            )
        }

        // Furnace Card
        item {
            InkCard(borderColor = InkColors.Bronze.copy(0.55f)) {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(tr(lang, furnace.nameZh, furnace.nameEn), style = MaterialTheme.typography.titleMedium, color = InkColors.BronzeDark)
                        Text(tr(lang, furnace.descZh, furnace.descEn), style = MaterialTheme.typography.bodySmall, color = InkColors.InkMuted)
                    }
                    InkBadge(
                        tr(lang, "阶 ${furnace.lv + 1}/5", "Tier ${furnace.lv + 1}/5"),
                        InkColors.BronzeSoftBg, InkColors.BronzeDark, InkColors.Bronze
                    )
                }
                Spacer(Modifier.height(8.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.fillMaxWidth()) {
                    StatMiniChip(tr(lang, "成丹增幅", "Quality"), "+${(furnace.qualityBonus * 100).roundToInt()}%", InkColors.JadeText, Modifier.weight(1f))
                    StatMiniChip(tr(lang, "异变率", "Mutate"), "${(furnace.mutationChance * 100).roundToInt()}%", InkColors.Plum, Modifier.weight(1f))
                    StatMiniChip(tr(lang, "省草率", "Save"), "${(furnace.herbSaveChance * 100).roundToInt()}%", InkColors.BronzeDark, Modifier.weight(1f))
                }
                Spacer(Modifier.height(10.dp))
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    if (nextFurnace != null) {
                        val hasOre = nextFurnace.oreCost == null || (s.inv.find { it.id == nextFurnace.oreCost.id }?.qty ?: 0) >= nextFurnace.oreCost.qty
                        val oreName = nextFurnace.oreCost?.let { GameData.ITEM_MAP[it.id]?.name + "×" + it.qty } ?: ""
                        InkActionButton(
                            text = tr(lang, "升阶 (${nextFurnace.stoneCost}石 ${oreName})", "Upgrade (${nextFurnace.stoneCost})"),
                            onClick = { vm.upgradeFurnace() },
                            enabled = s.stones >= nextFurnace.stoneCost && hasOre,
                            primary = true,
                            tint = InkColors.Bronze,
                            icon = Icons.Rounded.LocalFireDepartment,
                            modifier = Modifier.weight(1f)
                        )
                    }
                    InkActionButton(
                        text = if (s.autoAlchemy) tr(lang, "自动炼丹：开", "Auto: ON") else tr(lang, "自动炼丹：关", "Auto: OFF"),
                        onClick = { vm.toggleAutoAlchemy() },
                        primary = s.autoAlchemy,
                        tint = InkColors.Jade,
                        modifier = Modifier.weight(0.7f)
                    )
                }
                if (nextFurnace?.oreCost != null) {
                    val ore = nextFurnace.oreCost
                    val ownedOre = s.inv.find { it.id == ore.id }?.qty ?: 0
                    if (ownedOre < ore.qty) {
                        val oreName = GameData.ITEM_MAP[ore.id]?.name ?: ore.id
                        val hint = CraftSourceGuide.materialSource(ore.id)
                        Spacer(Modifier.height(8.dp))
                        Surface(
                            modifier = Modifier.fillMaxWidth(),
                            shape = androidx.compose.foundation.shape.RoundedCornerShape(8.dp),
                            color = InkColors.BronzeSoftBg.copy(alpha = 0.65f),
                            border = androidx.compose.foundation.BorderStroke(0.8.dp, InkColors.Bronze.copy(0.35f))
                        ) {
                            Row(
                                modifier = Modifier.fillMaxWidth().padding(horizontal = 10.dp, vertical = 6.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text(
                                    tr(lang, "缺 $oreName($ownedOre/${ore.qty}) · 来源：${hint.textZh}", "Need $oreName ($ownedOre/${ore.qty}) · ${hint.textEn}"),
                                    style = MaterialTheme.typography.labelSmall,
                                    color = InkColors.BronzeDark,
                                    modifier = Modifier.weight(1f)
                                )
                                if (hint.shortcut != SourceShortcut.NONE) {
                                    TextButton(
                                        onClick = { vm.openSourceShortcut(hint.shortcut) },
                                        modifier = Modifier.heightIn(min = 48.dp)
                                    ) {
                                        Text(tr(lang, hint.shortcutZh, hint.shortcutEn), color = InkColors.SealText, style = MaterialTheme.typography.labelMedium)
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }

        item {
            SectionHeading(tr(lang, "丹方名录 (${s.recipes.size}/${GameData.RECIPES.size})", "Recipes (${s.recipes.size}/${GameData.RECIPES.size})"))
        }

        items(GameData.RECIPES) { rcp ->
            val unlocked = rcp.id in s.recipes
            val canBrew = unlocked && herbs >= rcp.need
            val maxBatches = if (rcp.need > 0) herbs / rcp.need else 0
            val source = if (!unlocked) CraftSourceGuide.recipeSource(rcp) else null
            InkCard(contentPadding = PaddingValues(12.dp), containerColor = if (unlocked) InkColors.CardBg else InkColors.CardSoft) {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Column(modifier = Modifier.weight(1f)) {
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                            Text(rcp.name, style = MaterialTheme.typography.titleSmall, color = if (unlocked) InkColors.Ink else InkColors.InkDisabled)
                            if (!unlocked) InkBadge(tr(lang, "未习得", "Locked"))
                        }
                        Text(rcp.desc, style = MaterialTheme.typography.bodySmall, color = InkColors.InkMuted)
                        Text(
                            tr(lang, "消耗灵草 ×${rcp.need} → 产出 ×${rcp.yieldQty}", "Herbs ×${rcp.need} → Yield ×${rcp.yieldQty}"),
                            style = MaterialTheme.typography.labelSmall,
                            color = if (unlocked && !canBrew) InkColors.SealText else InkColors.JadeText
                        )
                        if (source != null) {
                            Spacer(Modifier.height(4.dp))
                            Text(
                                tr(lang, "获取途径：${source.textZh}", "Source: ${source.textEn}"),
                                style = MaterialTheme.typography.labelSmall,
                                color = InkColors.BronzeDark
                            )
                        } else if (!canBrew) {
                            Spacer(Modifier.height(4.dp))
                            val herbSrc = CraftSourceGuide.materialSource("herb")
                            Text(
                                tr(lang, "灵草来源：${herbSrc.textZh}", "Herbs: ${herbSrc.textEn}"),
                                style = MaterialTheme.typography.labelSmall,
                                color = InkColors.BronzeDark
                            )
                        }
                    }
                    Spacer(Modifier.width(8.dp))
                    if (unlocked) {
                        Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            if (canBrew) {
                                InkActionButton(tr(lang, "炼制 ×1", "Brew 1"), { vm.brewPill(rcp, 1) }, enabled = true, primary = true, tint = InkColors.Jade)
                                if (maxBatches > 1) {
                                    InkActionButton(tr(lang, "全炼 ($maxBatches)", "Max ($maxBatches)"), { vm.brewPill(rcp, maxBatches) }, tint = InkColors.Bronze)
                                }
                            } else {
                                InkActionButton(
                                    tr(lang, "去采药", "Gather"),
                                    { vm.openSourceShortcut(SourceShortcut.CULTIVATE) },
                                    tint = InkColors.Bronze
                                )
                            }
                        }
                    } else if (source != null && source.shortcut != SourceShortcut.NONE) {
                        InkActionButton(
                            tr(lang, source.shortcutZh, source.shortcutEn),
                            { vm.openSourceShortcut(source.shortcut) },
                            tint = InkColors.Bronze
                        )
                    }
                }
            }
        }
    }
}
