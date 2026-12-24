package com.example.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.example.R
import com.example.game.*
import com.example.ui.*
import com.example.ui.components.*
import com.example.ui.theme.InkColors

@Composable
fun DaoScreen(ui: GameUiState, vm: GameViewModel, modifier: Modifier = Modifier) {
    val s = ui.game
    val lang = ui.lang
    var subTab by remember { mutableIntStateOf(0) }
    val curHeart = GameData.DAO_HEART.find { it.id == s.daoHeart }

    LazyColumn(
        modifier = modifier.fillMaxSize(),
        contentPadding = PaddingValues(14.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            RealmBanner(
                imageRes = R.drawable.ink_dao_lotus,
                title = tr(lang, "大道问心", "Dao & Chronicle"),
                subtitle = tr(
                    lang,
                    "悟道 ${s.daoComprehend} · 道心：${curHeart?.name ?: "未定"} · 结局 ${s.unlockedEndings.size}/${StoryData.ENDINGS.size}",
                    "Insight: ${s.daoComprehend} · Heart: ${curHeart?.name ?: "None"} · Endings: ${s.unlockedEndings.size}"
                ),
                sealChar = "道"
            )
        }

        item {
            SubTabRow(
                labels = listOf(tr(lang, "悟道灵宝", "Dao & Relics"), tr(lang, "主线纪事", "Main Story")),
                selectedIndex = subTab,
                onSelect = { subTab = it },
                testTagPrefix = "dao_subtab"
            )
        }

        if (subTab == 0) {
            item {
                InkCard {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        InkActionButton(
                            text = tr(lang, "静观悟道 (10体)", "Comprehend (10)"),
                            onClick = { vm.daoMeditate() },
                            enabled = s.exploreEnergy >= 10,
                            primary = true,
                            tint = InkColors.Plum,
                            icon = Icons.Rounded.SelfImprovement,
                            modifier = Modifier.weight(1f)
                        )
                        InkActionButton(
                            text = tr(lang, "采天地灵宝 (15体)", "Harvest (15)"),
                            onClick = { vm.harvestSpiritDew() },
                            enabled = s.exploreEnergy >= 15,
                            tint = InkColors.Jade,
                            icon = Icons.Rounded.AutoAwesome,
                            modifier = Modifier.weight(1f)
                        )
                    }
                }
            }
            item { SectionHeading(tr(lang, "本命道心", "Dao Heart")) }
            items(GameData.DAO_HEART) { dh ->
                val locked = s.daoHeart == dh.id
                InkCard(contentPadding = PaddingValues(12.dp), borderColor = if (locked) InkColors.Plum else InkColors.Border) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Column(modifier = Modifier.weight(1f)) {
                            Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                                Text(dh.name, style = MaterialTheme.typography.titleSmall, color = InkColors.Ink)
                                if (locked) InkBadge(tr(lang, "当前道心", "Active"), InkColors.PlumTint, InkColors.Plum, InkColors.Plum)
                            }
                            Text(dh.desc, style = MaterialTheme.typography.bodySmall, color = InkColors.InkMuted)
                        }
                        if (!locked) {
                            Spacer(Modifier.width(8.dp))
                            InkActionButton(tr(lang, "立心", "Select"), { vm.lockDaoHeart(dh.id) }, tint = InkColors.Plum)
                        }
                    }
                }
            }
            item { SectionHeading(tr(lang, "已获天地灵宝", "Spirit Treasures")) }
            if (s.spiritItems.isEmpty()) {
                item { InkCard(containerColor = InkColors.CardSoft) { Text(tr(lang, "尚未采集天地灵宝，点击上方采天地灵宝寻缘。", "No spirit treasures yet."), style = MaterialTheme.typography.bodySmall, color = InkColors.InkMuted) } }
            } else items(s.spiritItems) { entry ->
                val def = GameData.SPIRIT_ITEMS.find { it.id == entry.id } ?: return@items
                InkCard(contentPadding = PaddingValues(12.dp)) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text("${def.name} ×${entry.qty}", style = MaterialTheme.typography.titleSmall, color = InkColors.BronzeDark)
                            Text(def.desc, style = MaterialTheme.typography.bodySmall, color = InkColors.InkMuted)
                        }
                        InkActionButton(tr(lang, "炼化", "Refine"), { vm.refineSpiritItem(entry.id) }, primary = true, tint = InkColors.Bronze)
                    }
                }
            }
        } else {
            // Alignment meters
            item {
                val al = s.storyAlignment
                InkCard {
                    Text(tr(lang, "道途倾向", "Dao Alignment"), style = MaterialTheme.typography.titleSmall, color = InkColors.Ink)
                    Spacer(Modifier.height(8.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                        StatMiniChip(tr(lang, "正道", "Righteous"), "${al.righteous}", InkColors.JadeText, Modifier.weight(1f))
                        StatMiniChip(tr(lang, "魔道", "Demonic"), "${al.demonic}", InkColors.SealText, Modifier.weight(1f))
                        StatMiniChip(tr(lang, "逍遥", "Free"), "${al.free}", InkColors.Teal, Modifier.weight(1f))
                    }
                }
            }
            items(StoryData.CHAPTERS) { ch ->
                val unlocked = s.realm >= ch.minRealm
                val chosenId = s.storyChoices[ch.id]
                val chosen = ch.choices.find { it.id == chosenId }
                val subArc = StoryData.SUB_ARCS[ch.id]
                InkCard(borderColor = if (chosen != null) InkColors.Jade.copy(0.5f) else InkColors.Border) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Text(tr(lang, ch.titleZh, ch.titleEn), style = MaterialTheme.typography.titleSmall, color = if (unlocked) InkColors.Ink else InkColors.InkDisabled)
                        if (!unlocked) InkBadge(tr(lang, "需 ${GameData.REALMS[ch.minRealm].name}", "Realm ${ch.minRealm}"))
                        else if (chosen != null) InkBadge(tr(lang, "已抉择", "Done"), InkColors.JadeSoftBg, InkColors.JadeDark, InkColors.Jade)
                    }
                    Spacer(Modifier.height(4.dp))
                    Text(tr(lang, ch.sceneZh, ch.sceneEn), style = MaterialTheme.typography.bodySmall, color = InkColors.InkMuted)
                    Spacer(Modifier.height(8.dp))
                    if (chosen != null) {
                        Text("✓ ${tr(lang, chosen.outcomeZh, chosen.outcomeEn)}", style = MaterialTheme.typography.bodySmall, color = InkColors.JadeText)
                        if (subArc != null) {
                            Spacer(Modifier.height(8.dp))
                            HorizontalDivider(color = InkColors.BorderSoft)
                            Spacer(Modifier.height(6.dp))
                            Text(tr(lang, subArc.titleZh, subArc.titleEn), style = MaterialTheme.typography.labelLarge, color = InkColors.BronzeDark)
                            val promptPair = subArc.promptByPath[chosen.alignment]
                            if (promptPair != null) Text(tr(lang, promptPair.first, promptPair.second), style = MaterialTheme.typography.bodySmall, color = InkColors.InkMuted)
                            val subChosenId = s.storySubChoices[ch.id]
                            if (subChosenId != null) {
                                val sc = subArc.choices.find { it.id == subChosenId }
                                if (sc != null) Text("✓ ${tr(lang, sc.outcomeZh, sc.outcomeEn)}", style = MaterialTheme.typography.bodySmall, color = InkColors.BronzeDark)
                            } else {
                                Spacer(Modifier.height(6.dp))
                                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                    subArc.choices.forEach { sc ->
                                        InkActionButton(tr(lang, sc.labelZh, sc.labelEn), { vm.chooseStorySub(ch.id, sc.id) }, tint = InkColors.Bronze, modifier = Modifier.fillMaxWidth())
                                    }
                                }
                            }
                        }
                    } else if (unlocked) {
                        Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            ch.choices.forEach { choice ->
                                val tint = when (choice.alignment) {
                                    "righteous" -> InkColors.Jade
                                    "demonic" -> InkColors.Seal
                                    else -> InkColors.Teal
                                }
                                InkActionButton(
                                    text = tr(lang, choice.labelZh, choice.labelEn),
                                    onClick = { vm.chooseStory(ch.id, choice.id) },
                                    tint = tint,
                                    modifier = Modifier.fillMaxWidth()
                                )
                            }
                        }
                    }
                }
            }
            item { SectionHeading(tr(lang, "结局图鉴 (永久加成)", "Endings Codex")) }
            items(StoryData.ENDINGS.values.toList()) { end ->
                val unl = end.id in s.unlockedEndings
                val al = s.storyAlignment
                val totalChoices = al.righteous + al.demonic + al.free
                val mx = maxOf(al.righteous, al.demonic, al.free)
                val mn = minOf(al.righteous, al.demonic, al.free)
                val condHint = when (end.id) {
                    "righteous_immortal" -> tr(
                        lang,
                        "条件：完成全部主线抉择且【正道】倾向最高（当前 正${al.righteous} / 魔${al.demonic} / 逍${al.free}）",
                        "Unlock: Complete all chapters with highest Righteous (R:${al.righteous} D:${al.demonic} F:${al.free})"
                    )
                    "demonic_sovereign" -> tr(
                        lang,
                        "条件：完成全部主线抉择且【魔道】倾向最高（当前 魔${al.demonic} / 正${al.righteous} / 逍${al.free}）",
                        "Unlock: Complete all chapters with highest Demonic (D:${al.demonic} R:${al.righteous} F:${al.free})"
                    )
                    "free_wanderer" -> tr(
                        lang,
                        "条件：完成全部主线抉择且【逍遥】倾向最高（当前 逍${al.free} / 正${al.righteous} / 魔${al.demonic}）",
                        "Unlock: Complete all chapters with highest Free (F:${al.free} R:${al.righteous} D:${al.demonic})"
                    )
                    else -> tr(
                        lang,
                        "条件：完成全部 ${StoryData.CHAPTERS.size} 章抉择且三道差值 ≤1（进度 $totalChoices/${StoryData.CHAPTERS.size}，当前差值 ${mx - mn}）",
                        "Unlock: All ${StoryData.CHAPTERS.size} chapters with path gap ≤1 ($totalChoices/${StoryData.CHAPTERS.size}, gap ${mx - mn})"
                    )
                }
                InkCard(contentPadding = PaddingValues(12.dp), borderColor = if (unl) InkColors.Bronze else InkColors.BorderSoft, containerColor = if (unl) InkColors.CardBg else InkColors.CardSoft) {
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.CenterVertically) {
                        VermilionSeal(tr(lang, end.sealZh, end.sealEn), size = 34.dp, color = if (unl) InkColors.BronzeDark else InkColors.InkDisabled, filled = unl)
                        Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                            Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                                Text(tr(lang, end.titleZh, end.titleEn), style = MaterialTheme.typography.titleSmall, color = if (unl) InkColors.Ink else InkColors.InkDisabled)
                                if (unl) InkBadge(tr(lang, "已达成", "Unlocked"), InkColors.BronzeSoftBg, InkColors.BronzeDark, InkColors.Bronze)
                            }
                            Text(tr(lang, end.codexBonus.labelZh, end.codexBonus.labelEn), style = MaterialTheme.typography.labelSmall, color = if (unl) InkColors.BronzeDark else InkColors.InkFaint)
                            if (!unl) {
                                Text(condHint, style = MaterialTheme.typography.labelSmall, color = InkColors.Teal)
                            }
                        }
                    }
                }
            }
        }
    }
}
