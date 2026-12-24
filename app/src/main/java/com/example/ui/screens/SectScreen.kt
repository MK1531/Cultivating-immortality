package com.example.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.example.R
import com.example.game.*
import com.example.ui.*
import com.example.ui.components.*
import com.example.ui.theme.InkColors

@Composable
fun SectScreen(ui: GameUiState, vm: GameViewModel, modifier: Modifier = Modifier) {
    val s = ui.game
    val lang = ui.lang
    var subTab by remember { mutableIntStateOf(0) }
    var showLeaveConfirm by remember { mutableStateOf(false) }
    val curSect = GameData.SECTS.find { it.id == s.sect }
    val decrees = remember(s.year, s.season) { SectSystems.getSeasonalDecrees(s.year, s.season) }
    val decreeKey = "${s.year}_${s.season}"
    val claimableDecreeCount = decrees.count { d ->
        val prog = if (s.decreeSeasonKey == decreeKey) (s.decreeProgress[d.metric] ?: 0) else 0
        val claimed = s.decreeSeasonKey == decreeKey && d.id in s.decreeClaimed
        prog >= d.target && !claimed
    }

    LazyColumn(
        modifier = modifier.fillMaxSize(),
        contentPadding = PaddingValues(14.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            RealmBanner(
                imageRes = R.drawable.ink_sect_pavilion,
                title = curSect?.let { I18n.sectName(lang, it.id, it.name) } ?: tr(lang, "散修无门", "Rogue Cultivator"),
                subtitle = if (curSect != null)
                    tr(lang, "职位：${I18n.sectRankLabel(lang, s.sectRank)} · 贡献：${s.sectContribute}", "Rank: ${I18n.sectRankLabel(lang, s.sectRank)} · Contrib: ${s.sectContribute}")
                else tr(lang, "择一仙门拜入，修秘术、领俸禄、争大比。", "Join a sect for secret arts, stipends, and tournaments."),
                sealChar = curSect?.name?.take(1) ?: "宗"
            )
        }

        // Seasonal Decrees
        item {
            SectionHeading(
                title = tr(lang, "季节悬赏 (${I18n.seasonLabel(lang, s.season)})", "Seasonal Decrees (${I18n.seasonLabel(lang, s.season)})"),
                trailing = if (claimableDecreeCount > 0) {
                    {
                        TextButton(
                            onClick = { vm.claimAllSeasonalDecrees() },
                            modifier = Modifier.heightIn(min = 48.dp)
                        ) {
                            Text(tr(lang, "一键领赏 ($claimableDecreeCount)", "Claim All ($claimableDecreeCount)"), color = InkColors.BronzeDark)
                        }
                    }
                } else null
            )
            Spacer(Modifier.height(8.dp))
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                decrees.forEach { d ->
                    val prog = if (s.decreeSeasonKey == decreeKey) (s.decreeProgress[d.metric] ?: 0) else 0
                    val claimed = s.decreeSeasonKey == decreeKey && d.id in s.decreeClaimed
                    val done = prog >= d.target
                    InkCard(contentPadding = PaddingValues(12.dp), borderColor = if (done && !claimed) InkColors.Bronze else InkColors.Border) {
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text(tr(lang, d.titleZh, d.titleEn), style = MaterialTheme.typography.titleSmall, color = InkColors.Ink)
                                Text(
                                    tr(lang, "灵石+${d.stones} · 贡献+${d.contribute}", "Stones+${d.stones} · Contrib+${d.contribute}"),
                                    style = MaterialTheme.typography.bodySmall,
                                    color = InkColors.BronzeDark
                                )
                                Spacer(Modifier.height(4.dp))
                                InkProgressBar(progress = prog.toFloat() / d.target.coerceAtLeast(1), color = if (done) InkColors.Bronze else InkColors.Jade, height = 6.dp)
                                Text("$prog / ${d.target}", style = MaterialTheme.typography.labelSmall, color = InkColors.InkFaint)
                            }
                            Spacer(Modifier.width(10.dp))
                            when {
                                claimed -> InkBadge(tr(lang, "已领", "Done"), InkColors.JadeSoftBg, InkColors.JadeDark, InkColors.Jade)
                                done -> InkActionButton(tr(lang, "领取", "Claim"), { vm.claimSeasonalDecree(d.id) }, primary = true, tint = InkColors.Bronze)
                                else -> InkBadge(tr(lang, "进行中", "Active"))
                            }
                        }
                    }
                }
            }
        }

        if (curSect == null) {
            item { SectionHeading(tr(lang, "拜入仙门", "Join a Sect")) }
            items(GameData.SECTS) { sect ->
                val canJoin = s.realm >= sect.needRealm
                InkCard(borderColor = Color(sect.colorHex).copy(alpha = 0.5f)) {
                    Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        VermilionSeal(sect.name.take(1), size = 40.dp, color = Color(sect.colorHex))
                        Column(modifier = Modifier.weight(1f)) {
                            Text(I18n.sectName(lang, sect.id, sect.name), style = MaterialTheme.typography.titleMedium, color = InkColors.Ink)
                            Text(I18n.sectDesc(lang, sect.id, sect.desc), style = MaterialTheme.typography.bodySmall, color = InkColors.InkMuted)
                            Text(
                                tr(lang, "需境界：${GameData.REALMS[sect.needRealm].name}", "Requires: ${I18n.realmLabel(lang, sect.needRealm, GameData.REALMS[sect.needRealm].name)}"),
                                style = MaterialTheme.typography.labelSmall,
                                color = if (canJoin) InkColors.JadeText else InkColors.Seal
                            )
                        }
                        InkActionButton(
                            text = tr(lang, "拜入", "Join"),
                            onClick = { vm.joinSect(sect.id) },
                            enabled = canJoin,
                            primary = true,
                            tint = Color(sect.colorHex)
                        )
                    }
                }
            }
        } else {
            item {
                SubTabRow(
                    labels = listOf(tr(lang, "大殿", "Hall"), tr(lang, "任务", "Missions"), tr(lang, "秘术", "Arts")),
                    selectedIndex = subTab,
                    onSelect = { subTab = it },
                    testTagPrefix = "sect_subtab"
                )
            }
            when (subTab) {
                0 -> item {
                    InkCard {
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            InkActionButton(
                                text = tr(lang, "晋升职位", "Promote"),
                                onClick = { vm.promoteSect() },
                                primary = true,
                                tint = InkColors.Seal,
                                icon = Icons.Rounded.MilitaryTech,
                                modifier = Modifier.weight(1f)
                            )
                            InkActionButton(
                                text = if (s.sectStipendCd > 0) tr(lang, "俸禄 (${s.sectStipendCd})", "Stipend (${s.sectStipendCd})") else tr(lang, "领俸禄", "Stipend"),
                                onClick = { vm.claimSectStipend() },
                                enabled = s.sectStipendCd == 0,
                                tint = InkColors.Bronze,
                                icon = Icons.Rounded.CardGiftcard,
                                modifier = Modifier.weight(1f)
                            )
                        }
                        Spacer(Modifier.height(8.dp))
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            InkActionButton(
                                text = tr(lang, "捐献 100 石", "Donate 100"),
                                onClick = { vm.donateSectStones(100) },
                                tint = InkColors.Jade,
                                modifier = Modifier.weight(1f)
                            )
                            InkActionButton(
                                text = tr(lang, "捐献 500 石", "Donate 500"),
                                onClick = { vm.donateSectStones(500) },
                                tint = InkColors.Jade,
                                modifier = Modifier.weight(1f)
                            )
                        }
                        Spacer(Modifier.height(8.dp))
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            InkActionButton(
                                text = tr(lang, "宗门宝库", "Sect Shop"),
                                onClick = { vm.openModal(ActiveModal.SECT_SHOP) },
                                tint = InkColors.BronzeDark,
                                icon = Icons.Rounded.Store,
                                modifier = Modifier.weight(1f)
                            )
                            InkActionButton(
                                text = tr(lang, "百宗大比", "Tournament"),
                                onClick = { vm.openTournament() },
                                primary = true,
                                tint = InkColors.Teal,
                                icon = Icons.Rounded.EmojiEvents,
                                modifier = Modifier.weight(1f)
                            )
                        }
                        Spacer(Modifier.height(10.dp))
                        HorizontalDivider(color = InkColors.BorderSoft)
                        Spacer(Modifier.height(6.dp))
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                            Text(tr(lang, "累计大比夺冠：${s.tournamentWins} 次", "Tournament Wins: ${s.tournamentWins}"), style = MaterialTheme.typography.bodySmall, color = InkColors.InkMuted)
                            TextButton(onClick = { showLeaveConfirm = true }, modifier = Modifier.heightIn(min = 48.dp)) {
                                Text(tr(lang, "退出宗门", "Leave Sect"), color = InkColors.Seal)
                            }
                        }
                    }
                }
                1 -> items(GameData.MISSION_TYPES) { m ->
                    InkCard(contentPadding = PaddingValues(12.dp)) {
                        Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text(m.name, style = MaterialTheme.typography.titleSmall, color = InkColors.Ink)
                                Text(m.desc, style = MaterialTheme.typography.bodySmall, color = InkColors.InkMuted)
                                Spacer(Modifier.height(4.dp))
                                Text(
                                    tr(lang, "贡献+${m.baseReward} · 石+${m.stoneReward} · 修为+${m.cultReward} · 体-${m.energyCost}", "Contrib+${m.baseReward} · +${m.stoneReward} · E-${m.energyCost}"),
                                    style = MaterialTheme.typography.labelSmall,
                                    color = InkColors.JadeText
                                )
                            }
                            Spacer(Modifier.width(8.dp))
                            InkActionButton(tr(lang, "接取", "Run"), { vm.doSectMission(m) }, enabled = s.exploreEnergy >= m.energyCost, primary = true, tint = InkColors.Jade)
                        }
                    }
                }
                2 -> items(GameData.SECT_TECHNIQUES) { tech ->
                    val learned = tech.id in s.learnedSectTechs
                    val active = s.activeSectTech == tech.id
                    InkCard(
                        contentPadding = PaddingValues(12.dp),
                        borderColor = if (active) InkColors.Plum else InkColors.Border
                    ) {
                        Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
                            Column(modifier = Modifier.weight(1f)) {
                                Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                                    Text(I18n.sectTechName(lang, tech.id, tech.name), style = MaterialTheme.typography.titleSmall, color = InkColors.Ink)
                                    if (active) InkBadge(tr(lang, "启用中", "Active"), InkColors.PlumTint, InkColors.Plum, InkColors.Plum)
                                }
                                Text(I18n.sectTechDesc(lang, tech.id, tech.desc), style = MaterialTheme.typography.bodySmall, color = InkColors.InkMuted)
                                if (!learned) Text(tr(lang, "消耗贡献：${tech.cost}", "Cost: ${tech.cost} Contrib"), style = MaterialTheme.typography.labelSmall, color = InkColors.BronzeDark)
                            }
                            Spacer(Modifier.width(8.dp))
                            InkActionButton(
                                text = if (active) tr(lang, "已启用", "On") else if (learned) tr(lang, "启用", "Use") else tr(lang, "参悟", "Learn"),
                                onClick = { vm.trainSectTech(tech) },
                                enabled = !active && (learned || s.sectContribute >= tech.cost),
                                primary = !learned,
                                tint = InkColors.Plum
                            )
                        }
                    }
                }
            }
        }
    }

    if (showLeaveConfirm && curSect != null) {
        AlertDialog(
            onDismissRequest = { showLeaveConfirm = false },
            containerColor = InkColors.ParchmentBg,
            title = { Text(tr(lang, "确认退出宗门", "Confirm Leaving Sect"), color = InkColors.Ink) },
            text = {
                Text(
                    tr(
                        lang,
                        "确定退出【${I18n.sectName(lang, curSect.id, curSect.name)}】吗？退出后当前职位与未用贡献可能清零，请谨慎操作。",
                        "Leave ${I18n.sectName(lang, curSect.id, curSect.name)}? Your rank and active sect perks will be cleared."
                    ),
                    color = InkColors.InkMuted
                )
            },
            confirmButton = {
                InkActionButton(
                    tr(lang, "确认退出", "Leave"),
                    onClick = {
                        showLeaveConfirm = false
                        vm.leaveSect()
                    },
                    primary = true,
                    tint = InkColors.Seal,
                    testTag = "confirm_leave_sect_btn"
                )
            },
            dismissButton = {
                TextButton(onClick = { showLeaveConfirm = false }, modifier = Modifier.heightIn(min = 48.dp)) {
                    Text(tr(lang, "暂不退出", "Cancel"), color = InkColors.InkMuted)
                }
            }
        )
    }
}
