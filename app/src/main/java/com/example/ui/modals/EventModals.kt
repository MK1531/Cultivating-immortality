package com.example.ui.modals

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.example.game.*
import com.example.ui.*
import com.example.ui.components.*
import com.example.ui.theme.InkColors
import kotlin.math.min
import kotlin.math.roundToInt

@Composable
fun BreakthroughModal(ui: GameUiState, vm: GameViewModel) {
    val s = ui.game
    val lang = ui.lang
    val next = GameData.REALMS.getOrNull(s.realm + 1) ?: return
    val base = next.baseChance
    val witBonus = s.wit * 0.012
    val pillBonus = s.btBoost
    val twBonus = StatsCalc.getTribWeaponTotals(s).btBonus
    val karmaBonus = StatsCalc.karmaBtBonus(s)
    val rootBonus = RootsData.getRootMeta(s.spiritualRoot).btBonus
    val seasonBonus = if (s.season == 3) 0.03 else 0.0
    val rawSum = base + witBonus + pillBonus + twBonus + karmaBonus + rootBonus + seasonBonus
    val chance = min(0.96, rawSum)
    val realmPillQty = s.inv.find { it.id == "pill_realm" }?.qty ?: 0

    val rows = buildList {
        add(tr(lang, "基础概率", "Base") to "+${(base * 100).roundToInt()}%")
        if (witBonus > 0) add(tr(lang, "悟性 (${s.wit})", "Wit (${s.wit})") to "+${(witBonus * 100).roundToInt()}%")
        if (rootBonus > 0) add(tr(lang, "灵根加成", "Root") to "+${(rootBonus * 100).roundToInt()}%")
        if (pillBonus > 0) add(tr(lang, "破境丹药效", "Pill Boost") to "+${(pillBonus * 100).roundToInt()}%")
        if (twBonus > 0) add(tr(lang, "渡劫法宝", "Trib. Relics") to "+${(twBonus * 100).roundToInt()}%")
        if (karmaBonus > 0) add(tr(lang, "轮回功德", "Karma") to "+${(karmaBonus * 100).roundToInt()}%")
        if (seasonBonus > 0) add(tr(lang, "寒冬凝元", "Winter Bonus") to "+${(seasonBonus * 100).roundToInt()}%")
    }

    InkModalShell(tr(lang, "冲击突破", "Breakthrough"), onDismiss = { vm.closeModal() }) {
        Text(
            tr(lang, "即将由【${GameData.REALMS[s.realm].name}】突破至【${next.name}】。", "Advancing to ${I18n.realmLabel(lang, s.realm + 1, next.name)}."),
            style = MaterialTheme.typography.bodyMedium,
            color = InkColors.Ink
        )
        Spacer(Modifier.height(10.dp))
        InkCard(containerColor = InkColors.BronzeSoftBg, borderColor = InkColors.Bronze) {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                Text(tr(lang, "综合成功率", "Total Success Rate"), style = MaterialTheme.typography.titleSmall, color = InkColors.BronzeDark)
                Text("${(chance * 100).roundToInt()}%", style = MaterialTheme.typography.titleLarge, color = InkColors.SealText)
            }
            Spacer(Modifier.height(6.dp))
            HorizontalDivider(color = InkColors.Bronze.copy(alpha = 0.28f))
            Spacer(Modifier.height(6.dp))
            Column(verticalArrangement = Arrangement.spacedBy(3.dp)) {
                rows.forEach { (label, valText) ->
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text(label, style = MaterialTheme.typography.labelSmall, color = InkColors.InkMuted)
                        Text(valText, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.SemiBold, color = InkColors.JadeDark)
                    }
                }
                if (rawSum > 0.96) {
                    Text(tr(lang, "※ 已达天道上限 96%", "※ Capped at 96%"), style = MaterialTheme.typography.labelSmall, color = InkColors.InkFaint)
                }
            }
            Spacer(Modifier.height(6.dp))
            Text(tr(lang, "失败将折损 50% 当前修为与 40% 当前气血。", "Failure costs 50% cult and 40% HP."), style = MaterialTheme.typography.bodySmall, color = InkColors.SealText)
        }
        Spacer(Modifier.height(10.dp))
        InkActionButton(
            text = if (realmPillQty > 0)
                tr(lang, "一键服破境丹 (+15%) · 余 ×$realmPillQty", "Use Breakthrough Pill (+15%) · ×$realmPillQty")
            else
                tr(lang, "暂无破境丹（可于坊市购入）", "No Breakthrough Pill (Buy in Shop)"),
            onClick = { vm.useOrEquipItem("pill_realm") },
            enabled = realmPillQty > 0 && chance < 0.96,
            primary = realmPillQty > 0 && chance < 0.96,
            tint = InkColors.Jade,
            modifier = Modifier.fillMaxWidth(),
            testTag = "bt_use_pill_btn"
        )
        Spacer(Modifier.height(10.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            InkActionButton(tr(lang, "暂缓", "Later"), { vm.closeModal() }, tint = InkColors.InkMuted, modifier = Modifier.weight(1f))
            InkActionButton(tr(lang, "立即突破", "Attempt"), { vm.confirmBreakthrough() }, primary = true, tint = InkColors.Seal, modifier = Modifier.weight(1f), testTag = "confirm_bt_btn")
        }
    }
}

@Composable
fun TribulationModal(ui: GameUiState, vm: GameViewModel) {
    val trib = ui.tribState ?: return
    val s = ui.game
    val lang = ui.lang
    val maxHp = StatsCalc.calcMaxHp(s)
    val maxSp = StatsCalc.calcMaxSp(s)
    val pills = s.inv.find { it.id == "pill_trib" }?.qty ?: 0

    InkModalShell(tr(lang, "⚡ 九天雷劫", "⚡ Heavenly Tribulation"), onDismiss = {}, dismissible = false) {
        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
            Text(tr(lang, "第 ${trib.wave} / ${trib.totalWaves} 道天雷", "Wave ${trib.wave} / ${trib.totalWaves}"), style = MaterialTheme.typography.titleMedium, color = InkColors.SealText)
            if (trib.mitigationTurns > 0) InkBadge(tr(lang, "护盾 ${trib.mitigationTurns}层", "Shield ${trib.mitigationTurns}"), InkColors.TealTint, InkColors.Teal)
        }
        Spacer(Modifier.height(8.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            Column(Modifier.weight(1f)) {
                Text("HP ${s.hp}/$maxHp", style = MaterialTheme.typography.labelSmall, color = InkColors.JadeText)
                InkProgressBar(s.hp.toFloat() / maxHp.coerceAtLeast(1), InkColors.Jade)
            }
            Column(Modifier.weight(1f)) {
                Text("SP ${s.sp}/$maxSp", style = MaterialTheme.typography.labelSmall, color = InkColors.Sky)
                InkProgressBar(s.sp.toFloat() / maxSp.coerceAtLeast(1), InkColors.Sky)
            }
        }
        Spacer(Modifier.height(10.dp))
        Surface(modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(8.dp), color = InkColors.ParchmentSlate, border = BorderStroke(0.8.dp, InkColors.BorderSoft)) {
            Column(Modifier.padding(10.dp), verticalArrangement = Arrangement.spacedBy(3.dp)) {
                trib.waveLog.takeLast(4).forEach { Text(it, style = MaterialTheme.typography.bodySmall, color = InkColors.InkBody) }
            }
        }
        Spacer(Modifier.height(12.dp))
        val omen = trib.activeOmen
        if (omen != null) {
            InkCard(borderColor = InkColors.Bronze, containerColor = InkColors.BronzeSoftBg) {
                Text(tr(lang, omen.titleZh, omen.titleEn), style = MaterialTheme.typography.titleSmall, color = InkColors.BronzeDark)
                Text(tr(lang, omen.descZh, omen.descEn), style = MaterialTheme.typography.bodySmall, color = InkColors.InkBody)
                Spacer(Modifier.height(8.dp))
                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    omen.choices.forEach { ch ->
                        InkActionButton(tr(lang, ch.labelZh, ch.labelEn), { vm.resolveTribulationOmen(ch) }, primary = true, tint = InkColors.Bronze, modifier = Modifier.fillMaxWidth())
                    }
                }
            }
        } else {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    InkActionButton(tr(lang, "硬抗天雷", "Endure"), { vm.resolveTribulationWave(TribulationMode.ENDURE) }, primary = true, tint = InkColors.Seal, modifier = Modifier.weight(1f))
                    InkActionButton(tr(lang, "金钟护体 (20灵)", "Shield (20)"), { vm.resolveTribulationWave(TribulationMode.SHIELD) }, enabled = s.sp >= 20, tint = InkColors.Teal, modifier = Modifier.weight(1f))
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    InkActionButton(tr(lang, "引雷淬体", "Temper"), { vm.resolveTribulationWave(TribulationMode.TEMPER) }, tint = InkColors.Plum, modifier = Modifier.weight(1f))
                    InkActionButton(tr(lang, "渡劫丹 (×$pills)", "Pill (×$pills)"), { vm.resolveTribulationWave(TribulationMode.PILL) }, enabled = pills > 0, tint = InkColors.Jade, modifier = Modifier.weight(1f))
                }
            }
        }
    }
}

@Composable
fun TournamentBracketModal(ui: GameUiState, vm: GameViewModel) {
    val br = ui.tournamentBracket ?: return
    val lang = ui.lang
    InkModalShell(tr(lang, "百宗大比", "Sect Tournament"), onDismiss = { vm.closeModal() }) {
        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
            Text(
                if (br.placement != null || br.round >= 3) tr(lang, "大比落幕", "Tournament Complete")
                else tr(lang, "第 ${br.round + 1}/3 轮", "Round ${br.round + 1}/3"),
                style = MaterialTheme.typography.titleSmall,
                color = InkColors.BronzeDark
            )
            br.placement?.let { pl ->
                val badgeLabel = when (pl) {
                    "champion" -> tr(lang, "魁首夺冠", "Champion")
                    "runner_up" -> tr(lang, "亚军", "Runner-Up")
                    "top4" -> tr(lang, "四强", "Top 4")
                    else -> tr(lang, "八强", "Top 8")
                }
                InkBadge(badgeLabel, InkColors.BronzeSoftBg, InkColors.BronzeDark, InkColors.Bronze)
            }
        }
        Spacer(Modifier.height(8.dp))
        br.rounds.getOrNull(br.round.coerceAtMost(br.rounds.lastIndex))?.forEach { m ->
            val aWon = m.winnerId == m.a.id
            val bWon = m.winnerId == m.b.id
            InkCard(contentPadding = PaddingValues(10.dp), borderColor = if (m.a.isPlayer || m.b.isPlayer) InkColors.Seal.copy(0.55f) else InkColors.Border) {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Text(
                        (if (aWon) "✦ " else "") + tr(lang, m.a.nameZh, m.a.nameEn),
                        fontWeight = if (m.a.isPlayer || aWon) FontWeight.Bold else FontWeight.Normal,
                        color = if (aWon) InkColors.JadeDark else if (m.a.isPlayer) InkColors.SealText else InkColors.Ink
                    )
                    Text("VS", style = MaterialTheme.typography.labelSmall, color = InkColors.InkFaint)
                    Text(
                        tr(lang, m.b.nameZh, m.b.nameEn) + (if (bWon) " ✦" else ""),
                        fontWeight = if (m.b.isPlayer || bWon) FontWeight.Bold else FontWeight.Normal,
                        color = if (bWon) InkColors.JadeDark else if (m.b.isPlayer) InkColors.SealText else InkColors.Ink
                    )
                }
            }
            Spacer(Modifier.height(6.dp))
        }
        br.lastLogZh?.let {
            Spacer(Modifier.height(6.dp))
            Text(tr(lang, it, br.lastLogEn ?: it), style = MaterialTheme.typography.bodySmall, color = InkColors.JadeDark)
        }
        Spacer(Modifier.height(10.dp))
        if (br.placement != null || br.round >= 3) {
            InkActionButton(tr(lang, "结束大比", "Close"), { vm.closeModal() }, primary = true, tint = InkColors.Bronze, modifier = Modifier.fillMaxWidth())
        } else {
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                InkActionButton(tr(lang, "稳守", "Guard"), { vm.fightTournamentRound(TournamentStance.GUARD) }, tint = InkColors.Teal, modifier = Modifier.weight(1f))
                InkActionButton(tr(lang, "均衡", "Balanced"), { vm.fightTournamentRound(TournamentStance.BALANCED) }, primary = true, tint = InkColors.Jade, modifier = Modifier.weight(1f))
                InkActionButton(tr(lang, "狂攻", "Fierce"), { vm.fightTournamentRound(TournamentStance.FIERCE) }, primary = true, tint = InkColors.Seal, modifier = Modifier.weight(1f))
            }
        }
    }
}

@Composable
fun EncounterModal(ui: GameUiState, vm: GameViewModel) {
    val ev = ui.activeEncounter ?: return
    val out = ui.encounterOutcome
    val lang = ui.lang
    InkModalShell(tr(lang, ev.titleZh, ev.titleEn), onDismiss = { vm.continueEncounter() }, dismissible = out != null) {
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.Top) {
            VermilionSeal(ev.seal, size = 40.dp, color = InkColors.Plum)
            Text(tr(lang, ev.descZh, ev.descEn), style = MaterialTheme.typography.bodyMedium, color = InkColors.InkBody, modifier = Modifier.weight(1f))
        }
        Spacer(Modifier.height(14.dp))
        if (out == null) {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                ev.choices.forEach { ch ->
                    InkActionButton(
                        text = "${tr(lang, ch.labelZh, ch.labelEn)} (${tr(lang, ch.tagZh, ch.tagEn)})",
                        onClick = { vm.chooseEncounter(ch) },
                        primary = true,
                        tint = InkColors.Plum,
                        modifier = Modifier.fillMaxWidth()
                    )
                }
            }
        } else {
            InkCard(containerColor = InkColors.CardSoft, borderColor = InkColors.Jade) {
                Text(tr(lang, out.logZh, out.logEn), style = MaterialTheme.typography.bodyMedium, color = InkColors.JadeDark)
            }
            Spacer(Modifier.height(12.dp))
            InkActionButton(tr(lang, "继续", "Continue"), { vm.continueEncounter() }, primary = true, tint = InkColors.Jade, modifier = Modifier.fillMaxWidth())
        }
    }
}

@Composable
fun RootDetailModal(ui: GameUiState, vm: GameViewModel) {
    val s = ui.game
    val lang = ui.lang
    val meta = RootsData.getRootMeta(s.spiritualRoot)
    val odds = RootsData.getRootTierOdds(s.reincarnations)

    InkModalShell(tr(lang, "五行灵根", "Spiritual Root"), onDismiss = { vm.closeModal() }) {
        InkCard(borderColor = InkColors.Bronze) {
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.CenterVertically) {
                VermilionSeal(meta.sealChar, size = 42.dp, color = InkColors.Seal)
                Column {
                    Text(tr(lang, meta.nameZh, meta.nameEn), style = MaterialTheme.typography.titleMedium, color = InkColors.Ink)
                    Text(RootsData.rootTierLabel(lang, meta.tier), style = MaterialTheme.typography.labelSmall, color = InkColors.SealText)
                }
            }
            Spacer(Modifier.height(8.dp))
            Text(tr(lang, meta.descZh, meta.descEn), style = MaterialTheme.typography.bodySmall, color = InkColors.InkMuted)
            Spacer(Modifier.height(8.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                StatMiniChip(tr(lang, "修炼", "Cult"), "×${meta.cultMult}", InkColors.JadeText, Modifier.weight(1f))
                StatMiniChip(tr(lang, "攻/防", "A/D"), "+${(meta.atkPct * 100).roundToInt()}/${(meta.defPct * 100).roundToInt()}%", InkColors.SealText, Modifier.weight(1f))
                StatMiniChip(tr(lang, "破境", "BT"), "+${(meta.btBonus * 100).roundToInt()}%", InkColors.BronzeDark, Modifier.weight(1f))
            }
        }
        Spacer(Modifier.height(10.dp))
        val mythicPct = ((odds["mythic"] ?: 0.0) * 100).roundToInt()
        val epicPct = ((odds["epic"] ?: 0.0) * 100).roundToInt()
        val rarePct = ((odds["rare"] ?: 0.0) * 100).roundToInt()
        Text(
            tr(lang, "当前洗根概率：变异 $mythicPct% · 天灵 $epicPct% · 双灵 $rarePct%", "Odds: Mythic $mythicPct% · Heavenly $epicPct% · Dual $rarePct%"),
            style = MaterialTheme.typography.bodySmall,
            color = InkColors.InkMuted
        )
        Spacer(Modifier.height(10.dp))
        InkActionButton(
            text = tr(lang, "消耗 ${RootsData.ROOT_REROLL_KARMA_COST} 功德重塑灵根 (当前:${s.karma})", "Reroll Root (${RootsData.ROOT_REROLL_KARMA_COST} Karma)"),
            onClick = { vm.rerollSpiritualRoot() },
            enabled = s.karma >= RootsData.ROOT_REROLL_KARMA_COST,
            primary = true,
            tint = InkColors.Seal,
            modifier = Modifier.fillMaxWidth()
        )
    }
}

@Composable
fun ReincarnationModal(ui: GameUiState, vm: GameViewModel) {
    val s = ui.game
    val lang = ui.lang
    val gain = StatsCalc.calcReincarnationKarma(s)
    InkModalShell(tr(lang, "轮回转世 · 功德殿", "Reincarnation & Karma"), onDismiss = { vm.closeModal() }) {
        InkCard(containerColor = InkColors.BronzeSoftBg, borderColor = InkColors.Bronze) {
            Text(tr(lang, "当前世数：第 ${s.reincarnations + 1} 世 · 功德：${s.karma}", "Life #${s.reincarnations + 1} · Karma: ${s.karma}"), style = MaterialTheme.typography.titleSmall, color = InkColors.BronzeDark)
            Spacer(Modifier.height(4.dp))
            Text(
                if (gain > 0) tr(lang, "此刻转世可获因果功德 +$gain（保留天兵、结局与功德天赋）。", "Reincarnate now for +$gain Karma.")
                else tr(lang, "需达到【合体期】方可开启轮回转世。", "Reach Body Integration (Realm 18) to reincarnate."),
                style = MaterialTheme.typography.bodySmall,
                color = InkColors.InkBody
            )
            Spacer(Modifier.height(8.dp))
            InkActionButton(tr(lang, "踏入轮回 (+$gain 功德)", "Reincarnate (+$gain)"), { vm.performReincarnation() }, enabled = gain > 0, primary = true, tint = InkColors.Seal, modifier = Modifier.fillMaxWidth())
        }
        Spacer(Modifier.height(10.dp))
        LazyColumn(modifier = Modifier.weight(1f, fill = false), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            items(GameData.KARMA_PERKS) { perk ->
                val lv = s.karmaPerks[perk.id] ?: 0
                val cost = perk.baseCost + lv * perk.costStep
                val max = lv >= perk.maxLv
                InkCard(contentPadding = PaddingValues(10.dp)) {
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Column(Modifier.weight(1f)) {
                            Text("${perk.icon} ${perk.name} ($lv/${perk.maxLv})", style = MaterialTheme.typography.titleSmall, color = InkColors.Ink)
                            Text(perk.desc, style = MaterialTheme.typography.bodySmall, color = InkColors.InkMuted)
                        }
                        if (max) InkBadge(tr(lang, "圆满", "Max"), InkColors.BronzeSoftBg, InkColors.BronzeDark)
                        else InkActionButton(tr(lang, "$cost 功德", "$cost"), { vm.buyKarmaPerk(perk) }, enabled = s.karma >= cost, primary = true, tint = InkColors.Bronze)
                    }
                }
            }
        }
    }
}
