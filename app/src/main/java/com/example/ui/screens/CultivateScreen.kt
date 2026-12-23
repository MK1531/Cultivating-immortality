package com.example.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.*
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.R
import com.example.game.*
import com.example.ui.ActiveModal
import com.example.ui.GameUiState
import com.example.ui.GameViewModel
import com.example.ui.components.*
import com.example.ui.theme.InkColors
import com.example.ui.theme.SerifDisplayFamily
import kotlin.math.roundToInt

@Composable
fun CultivateScreen(ui: GameUiState, vm: GameViewModel, modifier: Modifier = Modifier) {
    val s = ui.game
    val lang = ui.lang
    val realm = GameData.REALMS.getOrElse(s.realm) { GameData.REALMS.first() }
    val nextRealm = GameData.REALMS.getOrNull(s.realm + 1)
    val cave = GameData.CAVE_LEVELS.getOrElse(s.caveLv) { GameData.CAVE_LEVELS.first() }
    val rootMeta = RootsData.getRootMeta(s.spiritualRoot)
    val maxHp = StatsCalc.calcMaxHp(s)
    val maxSp = StatsCalc.calcMaxSp(s)
    val atk = StatsCalc.calcAtk(s)
    val def = StatsCalc.calcDef(s)
    val eff = StatsCalc.calcEff(s)
    val canBreakthrough = nextRealm != null && s.cult >= nextRealm.cult

    LazyColumn(
        modifier = modifier.fillMaxSize(),
        contentPadding = PaddingValues(14.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            RealmBanner(
                imageRes = R.drawable.ink_misty_peaks,
                title = I18n.realmLabel(lang, s.realm, realm.name),
                subtitle = tr(
                    lang,
                    "洞府：${cave.name} · 修炼效率 ×${"%.2f".format(eff)} · ${rootMeta.nameZh}",
                    "Cave: ${cave.name} · Eff ×${"%.2f".format(eff)} · ${rootMeta.nameEn}"
                ),
                sealChar = rootMeta.sealChar
            )
        }

        // Meditate Orb & Breakthrough Card
        item {
            InkCard {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        tr(lang, "修为境界", "Cultivation Progress"),
                        style = MaterialTheme.typography.titleSmall,
                        color = InkColors.InkStrong
                    )
                    if (nextRealm != null) {
                        InkBadge(
                            text = "${s.cult} / ${nextRealm.cult}",
                            containerColor = if (canBreakthrough) InkColors.SealTint else InkColors.JadeTint,
                            contentColor = if (canBreakthrough) InkColors.SealText else InkColors.JadeText,
                            borderColor = if (canBreakthrough) InkColors.Seal.copy(0.4f) else InkColors.Jade.copy(0.35f)
                        )
                    } else {
                        InkBadge(tr(lang, "已飞升", "Ascended"), InkColors.BronzeSoftBg, InkColors.BronzeDark, InkColors.Bronze)
                    }
                }
                Spacer(Modifier.height(8.dp))
                InkProgressBar(
                    progress = if (nextRealm != null && nextRealm.cult > 0) (s.cult.toFloat() / nextRealm.cult.toFloat()) else 1f,
                    color = if (canBreakthrough) InkColors.Seal else InkColors.Jade,
                    height = 10.dp
                )
                Spacer(Modifier.height(14.dp))

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(14.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    // Meditate circular ink orb
                    Box(
                        modifier = Modifier
                            .size(92.dp)
                            .clip(CircleShape)
                            .background(
                                Brush.radialGradient(
                                    listOf(InkColors.Jade.copy(alpha = 0.22f), InkColors.CardSoft, InkColors.ParchmentDeep)
                                )
                            )
                            .border(2.dp, InkColors.Jade, CircleShape)
                            .testTag("meditate_button")
                            .clickable { vm.cmdMeditate() },
                        contentAlignment = Alignment.Center
                    ) {
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            Text(
                                tr(lang, "打坐\n纳灵", "MEDITATE"),
                                fontFamily = SerifDisplayFamily,
                                fontWeight = FontWeight.Bold,
                                fontSize = if (lang == Lang.EN) 12.sp else 16.sp,
                                lineHeight = 19.sp,
                                color = InkColors.JadeDark,
                                textAlign = TextAlign.Center
                            )
                        }
                    }

                    Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        InkActionButton(
                            text = if (nextRealm != null && (s.realm + 1) in GameData.TRIBULATION_REALMS && canBreakthrough)
                                tr(lang, "渡劫突破", "Tribulation!")
                            else
                                tr(lang, "冲击突破", "Breakthrough"),
                            onClick = { vm.cmdBreakthrough() },
                            enabled = canBreakthrough,
                            primary = true,
                            tint = InkColors.Seal,
                            icon = Icons.Rounded.Bolt,
                            modifier = Modifier.fillMaxWidth(),
                            testTag = "breakthrough_button"
                        )
                        InkActionButton(
                            text = if (s.realm < 6) tr(lang, "自动打坐 (筑基解锁)", "Auto (Foundation)")
                            else if (s.autoMeditate) tr(lang, "自动打坐：开启", "Auto-Meditate: ON")
                            else tr(lang, "自动打坐：关闭", "Auto-Meditate: OFF"),
                            onClick = { vm.cmdToggleAutoMeditate() },
                            primary = s.realm >= 6 && s.autoMeditate,
                            tint = InkColors.Jade,
                            icon = if (s.autoMeditate && s.realm >= 6) Icons.Rounded.Pause else Icons.Rounded.PlayArrow,
                            modifier = Modifier.fillMaxWidth(),
                            testTag = "auto_meditate_button"
                        )
                    }
                }

                Spacer(Modifier.height(12.dp))
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    StatMiniChip(tr(lang, "攻击", "ATK"), "$atk", InkColors.SealText, Modifier.weight(1f))
                    StatMiniChip(tr(lang, "防御", "DEF"), "$def", InkColors.Teal, Modifier.weight(1f))
                    StatMiniChip(tr(lang, "气血", "HP"), "$maxHp", InkColors.JadeText, Modifier.weight(1f))
                    StatMiniChip(tr(lang, "悟性", "WIT"), "${s.wit}", InkColors.Plum, Modifier.weight(1f))
                }
                Spacer(Modifier.height(6.dp))
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    StatMiniChip(tr(lang, "根骨", "BONE"), "${s.bone}", InkColors.Ink, Modifier.weight(1f))
                    StatMiniChip(tr(lang, "灵力", "SP"), "$maxSp", InkColors.Sky, Modifier.weight(1f))
                    StatMiniChip(tr(lang, "气运", "LUCK"), "${StatsCalc.calcLuck(s)}", InkColors.BronzeDark, Modifier.weight(1f))
                    StatMiniChip(tr(lang, "功德", "KARMA"), "${s.karma}", InkColors.Seal, Modifier.weight(1f))
                }
            }
        }

        // Cave Affairs
        item {
            SectionHeading(tr(lang, "洞府雅事", "Cave Affairs"))
            Spacer(Modifier.height(8.dp))
            InkCard {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    InkActionButton(
                        text = tr(lang, "采药 (12体)", "Herbs (12)"),
                        onClick = { vm.cmdGatherHerbs() },
                        tint = InkColors.Jade,
                        icon = Icons.Rounded.Spa,
                        modifier = Modifier.weight(1f),
                        testTag = "gather_herbs_btn"
                    )
                    InkActionButton(
                        text = tr(lang, "挖矿 (15体)", "Mine (15)"),
                        onClick = { vm.cmdMineStones() },
                        tint = InkColors.Bronze,
                        icon = Icons.Rounded.Diamond,
                        modifier = Modifier.weight(1f),
                        testTag = "mine_stones_btn"
                    )
                }
                Spacer(Modifier.height(8.dp))
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    InkActionButton(
                        text = tr(lang, "歇息回元", "Rest"),
                        onClick = { vm.cmdRest() },
                        tint = InkColors.Teal,
                        icon = Icons.Rounded.Bedtime,
                        modifier = Modifier.weight(1f),
                        testTag = "rest_btn"
                    )
                    InkActionButton(
                        text = tr(lang, "洞府升级", "Cave"),
                        onClick = { vm.openModal(ActiveModal.CAVE) },
                        tint = InkColors.BronzeDark,
                        icon = Icons.Rounded.HomeWork,
                        modifier = Modifier.weight(1f),
                        testTag = "open_cave_btn"
                    )
                }
                Spacer(Modifier.height(8.dp))
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    InkActionButton(
                        text = tr(lang, "护山阵法 (${s.activeFormations.size})", "Formations (${s.activeFormations.size})"),
                        onClick = { vm.openModal(ActiveModal.FORMATIONS) },
                        tint = InkColors.Plum,
                        icon = Icons.Rounded.AutoAwesome,
                        modifier = Modifier.weight(1f),
                        testTag = "open_formations_btn"
                    )
                    InkActionButton(
                        text = tr(lang, "灵根详情", "Root Info"),
                        onClick = { vm.openModal(ActiveModal.ROOT_DETAIL) },
                        tint = InkColors.Seal,
                        icon = Icons.Rounded.Flare,
                        modifier = Modifier.weight(1f),
                        testTag = "open_root_btn"
                    )
                }
                val syns = StatsCalc.getActiveSynergies(s.activeFormations)
                if (syns.isNotEmpty()) {
                    Spacer(Modifier.height(10.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.fillMaxWidth()) {
                        syns.forEach { syn ->
                            InkBadge(
                                text = "${syn.icon} ${syn.name}",
                                containerColor = InkColors.PlumTint,
                                contentColor = InkColors.Plum,
                                borderColor = InkColors.Plum.copy(0.4f)
                            )
                        }
                    }
                }
            }
        }

        // Equipped Heart Methods
        item {
            SectionHeading(
                tr(lang, "已修心法 (${s.heartMethods.size})", "Heart Methods (${s.heartMethods.size})"),
                trailing = {
                    Text(
                        tr(lang, "背包中使用心法典籍习得", "Learn from Bag"),
                        style = MaterialTheme.typography.labelSmall,
                        color = InkColors.InkFaint
                    )
                }
            )
            Spacer(Modifier.height(8.dp))
            if (s.heartMethods.isEmpty()) {
                InkCard(containerColor = InkColors.CardSoft) {
                    Text(
                        tr(lang, "尚未修习心法，可前往坊市购入或秘境寻获心法典籍。", "No heart methods learned yet. Buy manuals in Shop or loot them in Realms."),
                        style = MaterialTheme.typography.bodySmall,
                        color = InkColors.InkMuted
                    )
                }
            } else {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    s.heartMethods.forEach { hm ->
                        InkCard(contentPadding = PaddingValues(12.dp)) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(hm.name, style = MaterialTheme.typography.titleSmall, color = InkColors.Ink)
                                    Text(
                                        tr(lang, "效果：${hm.bonus} +${(hm.valAmount * 100).roundToInt()}%", "Bonus: ${hm.bonus} +${(hm.valAmount * 100).roundToInt()}%"),
                                        style = MaterialTheme.typography.bodySmall,
                                        color = InkColors.JadeText
                                    )
                                }
                                TextButton(
                                    onClick = { vm.unequipHeartMethod(hm) },
                                    modifier = Modifier.heightIn(min = 48.dp)
                                ) {
                                    Text(tr(lang, "卸下", "Unequip"), color = InkColors.SealText)
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}
