package com.example.ui.screens

import androidx.compose.animation.core.*
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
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
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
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
import com.example.ui.MainTab
import com.example.ui.components.*
import com.example.ui.claimableAchievements
import com.example.ui.theme.InkColors
import com.example.ui.theme.SerifDisplayFamily
import kotlin.math.cos
import kotlin.math.floor
import kotlin.math.sin

@OptIn(ExperimentalLayoutApi::class)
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
    val estCultPerTap = floor((24 + s.realm * 4) * eff * (1.0 + cave.cultBonus)).toLong()
    val canBreakthrough = nextRealm != null && s.cult >= nextRealm.cult
    val progress = if (nextRealm != null && nextRealm.cult > 0) (s.cult.toFloat() / nextRealm.cult.toFloat()).coerceIn(0f, 1f) else 1f
    val autoActive = s.realm >= 1 && s.autoMeditate
    val gearUpgrades = StatsCalc.findBestGearForSlots(s)
    val claimableAchCount = vm.claimableAchievements().size
    val claimableDecreeCount = SectSystems.getClaimableDecrees(s).size
    val nextCave = GameData.CAVE_LEVELS.getOrNull(s.caveLv + 1)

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
                    "${cave.name} · 效率 ×${"%.2f".format(eff)} · ${rootMeta.nameZh}",
                    "${cave.name} · Eff ×${"%.2f".format(eff)} · ${rootMeta.nameEn}"
                ),
                sealChar = rootMeta.sealChar
            )
        }

        // Lightweight Milestone Goal Strip (当前目标)
        item {
            MilestoneGoalCard(
                ui = ui,
                canBreakthrough = canBreakthrough,
                nextRealm = nextRealm,
                progress = progress,
                gearUpgradeCount = gearUpgrades.size,
                claimableAchCount = claimableAchCount,
                claimableDecreeCount = claimableDecreeCount,
                nextCave = nextCave,
                onBreakthrough = { vm.cmdBreakthrough() },
                onEquipBest = { vm.cmdEquipBestGear() },
                onEnableAuto = { vm.cmdToggleAutoMeditate() },
                onOpenCave = { vm.openModal(ActiveModal.CAVE) },
                onNavigate = { tab, sub -> vm.navigateTo(tab, sub) }
            )
        }

        // Pixel Cultivator Sanctum (灵台观相)
        item {
            val hpRatio = if (maxHp > 0) (s.hp.toFloat() / maxHp.toFloat()).coerceIn(0f, 1f) else 1f
            val spRatio = if (maxSp > 0) (s.sp.toFloat() / maxSp.toFloat()).coerceIn(0f, 1f) else 1f
            val nextIsTribulation = nextRealm != null && (s.realm + 1) in GameData.TRIBULATION_REALMS
            val livePixelState = resolveLivePixelState(
                transientAction = ui.pixelAction,
                cultivationStance = ui.cultivationStance,
                canBreakthrough = canBreakthrough,
                nextIsTribulation = nextIsTribulation,
                autoActive = autoActive,
                hpRatio = hpRatio,
                spRatio = spRatio,
                energy = s.exploreEnergy
            )
            PixelCultivatorCard(
                liveState = livePixelState,
                activeStance = ui.cultivationStance,
                realm = s.realm,
                season = s.season,
                hasWeapon = s.equipped.weapon != null,
                hasPet = s.activePet != null,
                hasCompanion = s.activeCompanion != null,
                sectId = s.sect,
                hpRatio = hpRatio,
                spRatio = spRatio,
                lang = lang,
                onSelectStance = { vm.setCultivationStance(it) },
                onTapStage = { vm.cmdMeditate() }
            )
        }

        // Core Idle Cultivation Sanctum Card
        item {
            InkCard(withCorners = true, borderColor = if (canBreakthrough) InkColors.Bronze else InkColors.BorderStrong) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text(
                            tr(lang, "修为境界", "Cultivation Progress"),
                            style = MaterialTheme.typography.titleSmall.copy(fontFamily = SerifDisplayFamily, fontWeight = FontWeight.Bold),
                            color = InkColors.InkStrong
                        )
                        if (autoActive) {
                            InkBadge(tr(lang, "吐纳中", "Auto"), InkColors.JadeSoftBg, InkColors.JadeDark, InkColors.Jade.copy(0.4f))
                        }
                    }
                    if (nextRealm != null) {
                        InkBadge(
                            text = "${s.cult} / ${nextRealm.cult}",
                            containerColor = if (canBreakthrough) InkColors.SealTint else InkColors.JadeTint,
                            contentColor = if (canBreakthrough) InkColors.SealText else InkColors.JadeText,
                            borderColor = if (canBreakthrough) InkColors.Seal.copy(0.45f) else InkColors.Jade.copy(0.35f)
                        )
                    } else {
                        InkBadge(tr(lang, "已飞升", "Ascended"), InkColors.BronzeSoftBg, InkColors.BronzeDark, InkColors.Bronze)
                    }
                }
                Spacer(Modifier.height(8.dp))
                InkProgressBar(
                    progress = progress,
                    color = if (canBreakthrough) InkColors.Seal else InkColors.Jade,
                    height = 9.dp
                )
                Spacer(Modifier.height(6.dp))
                // Compact idle rate readout
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        tr(lang, "单次纳灵约 +$estCultPerTap 修为", "~+$estCultPerTap Cult / breath"),
                        style = MaterialTheme.typography.labelSmall,
                        color = InkColors.JadeText
                    )
                    Text(
                        nextRealm?.let { tr(lang, "下一境：${it.name} (${(progress * 100).toInt()}%)", "Next: ${I18n.realmLabel(lang, s.realm + 1, it.name)} (${(progress * 100).toInt()}%)") }
                            ?: tr(lang, "大道圆满", "Peak reached"),
                        style = MaterialTheme.typography.labelSmall,
                        color = if (canBreakthrough) InkColors.SealText else InkColors.InkFaint
                    )
                }

                Spacer(Modifier.height(14.dp))

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(14.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    MeditateQiOrb(
                        progress = progress,
                        autoActive = autoActive,
                        readyToBreak = canBreakthrough,
                        label = tr(lang, "打坐\n纳灵", "MEDITATE"),
                        isEnglish = lang == Lang.EN,
                        onClick = { vm.cmdMeditate() }
                    )

                    Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        InkActionButton(
                            text = if (nextRealm != null && (s.realm + 1) in GameData.TRIBULATION_REALMS && canBreakthrough)
                                tr(lang, "渡劫突破", "Tribulation!")
                            else if (canBreakthrough)
                                tr(lang, "灵满 · 突破", "Breakthrough!")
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
                            text = if (s.realm < 1) tr(lang, "自动打坐 (炼气二启)", "Auto (Qi Ref. II)")
                            else if (s.autoMeditate) tr(lang, "自动打坐：开启", "Auto-Meditate: ON")
                            else tr(lang, "自动打坐：关闭", "Auto-Meditate: OFF"),
                            onClick = { vm.cmdToggleAutoMeditate() },
                            primary = autoActive,
                            tint = InkColors.Jade,
                            icon = if (autoActive) Icons.Rounded.Pause else Icons.Rounded.PlayArrow,
                            modifier = Modifier.fillMaxWidth(),
                            testTag = "auto_meditate_button"
                        )
                    }
                }

                Spacer(Modifier.height(14.dp))
                HorizontalDivider(color = InkColors.BorderLight)
                Spacer(Modifier.height(10.dp))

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

        // Live Recent Chronicle Strip (idle feedback without opening sheet)
        if (ui.logs.isNotEmpty()) {
            item {
                InkCard(containerColor = InkColors.CardSoft, borderColor = InkColors.BorderSoft, contentPadding = PaddingValues(horizontal = 12.dp, vertical = 9.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            tr(lang, "近况手记", "Recent Chronicle"),
                            style = MaterialTheme.typography.labelMedium.copy(fontFamily = SerifDisplayFamily, fontWeight = FontWeight.Bold),
                            color = InkColors.BronzeDark
                        )
                        Text(
                            tr(lang, "第${s.turn}息", "Turn ${s.turn}"),
                            style = MaterialTheme.typography.labelSmall,
                            color = InkColors.InkFaint
                        )
                    }
                    Spacer(Modifier.height(3.dp))
                    ui.logs.takeLast(3).forEach { entry ->
                        LogRow(entry)
                    }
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
                        text = tr(lang, "储物袋", "Bag"),
                        onClick = { vm.openModal(ActiveModal.INVENTORY) },
                        tint = InkColors.Seal,
                        icon = Icons.Rounded.Inventory2,
                        modifier = Modifier.weight(1f),
                        testTag = "open_bag_btn"
                    )
                }
                val syns = StatsCalc.getActiveSynergies(s.activeFormations)
                if (syns.isNotEmpty()) {
                    Spacer(Modifier.height(10.dp))
                    FlowRow(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                        verticalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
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

        // Equipped Heart Methods (fixed display using hm.desc!)
        item {
            SectionHeading(
                tr(lang, "已修心法 (${s.heartMethods.size})", "Heart Methods (${s.heartMethods.size})"),
                trailing = {
                    Text(
                        tr(lang, "背包中使用典籍习得", "Learn from Bag"),
                        style = MaterialTheme.typography.labelSmall,
                        color = InkColors.InkFaint
                    )
                }
            )
            Spacer(Modifier.height(8.dp))
            if (s.heartMethods.isEmpty()) {
                EmptyHintCard(
                    icon = Icons.Rounded.MenuBook,
                    text = tr(lang, "尚未修习心法，可前往坊市购入或在秘境中寻获心法典籍。", "No heart methods learned yet. Buy manuals in Shop or loot them in Realms.")
                )
            } else {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    s.heartMethods.forEach { hm ->
                        InkCard(contentPadding = PaddingValues(12.dp)) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Row(modifier = Modifier.weight(1f), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                    VermilionSeal("法", size = 32.dp, color = InkColors.Jade, filled = false)
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text(hm.name, style = MaterialTheme.typography.titleSmall, color = InkColors.Ink)
                                        Text(hm.desc, style = MaterialTheme.typography.bodySmall, color = InkColors.JadeText)
                                    }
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

@Composable
private fun MilestoneGoalCard(
    ui: GameUiState,
    canBreakthrough: Boolean,
    nextRealm: Realm?,
    progress: Float,
    gearUpgradeCount: Int,
    claimableAchCount: Int,
    claimableDecreeCount: Int,
    nextCave: CaveLevel?,
    onBreakthrough: () -> Unit,
    onEquipBest: () -> Unit,
    onEnableAuto: () -> Unit,
    onOpenCave: () -> Unit,
    onNavigate: (MainTab, Int) -> Unit
) {
    val s = ui.game
    val lang = ui.lang

    data class GoalSpec(
        val badge: String,
        val title: String,
        val btnText: String,
        val prog: Float?,
        val primary: Boolean,
        val tint: androidx.compose.ui.graphics.Color,
        val action: () -> Unit
    )

    val goal = when {
        canBreakthrough && nextRealm != null -> GoalSpec(
            badge = tr(lang, "任务提示", "Quest"),
            title = tr(lang, "【突破任务】修为已满，可冲击【${nextRealm.name}】", "[Breakthrough] Ready to ascend to ${I18n.realmLabel(lang, s.realm + 1, nextRealm.name)}"),
            btnText = tr(lang, "立即突破", "Break"),
            prog = 1f,
            primary = true,
            tint = InkColors.Seal,
            action = onBreakthrough
        )
        gearUpgradeCount > 0 -> GoalSpec(
            badge = tr(lang, "任务提示", "Quest"),
            title = tr(lang, "【战力任务】背包中有 $gearUpgradeCount 件更强的法宝装备", "[Gear] $gearUpgradeCount stronger gear piece(s) ready to equip"),
            btnText = tr(lang, "一键换装", "Equip"),
            prog = null,
            primary = true,
            tint = InkColors.Jade,
            action = onEquipBest
        )
        s.realm >= 1 && !s.autoMeditate -> GoalSpec(
            badge = tr(lang, "任务提示", "Quest"),
            title = tr(lang, "【挂机任务】开启自动打坐，离线与挂机持续吐纳", "[Idle] Enable Auto-Meditate to grow effortlessly"),
            btnText = tr(lang, "开启挂机", "Enable"),
            prog = null,
            primary = true,
            tint = InkColors.Jade,
            action = onEnableAuto
        )
        claimableDecreeCount > 0 -> GoalSpec(
            badge = tr(lang, "任务提示", "Quest"),
            title = tr(lang, "【悬赏任务】有 $claimableDecreeCount 项季节悬赏已达成可领", "[Decree] $claimableDecreeCount seasonal decree(s) ready to claim"),
            btnText = tr(lang, "去领奖", "Claim"),
            prog = 1f,
            primary = true,
            tint = InkColors.Bronze,
            action = { onNavigate(MainTab.SECT, 0) }
        )
        claimableAchCount > 0 -> GoalSpec(
            badge = tr(lang, "任务提示", "Quest"),
            title = tr(lang, "【成就任务】有 $claimableAchCount 项大道成就待领取灵石", "[Feat] $claimableAchCount achievement(s) ready to claim"),
            btnText = tr(lang, "去领奖", "Claim"),
            prog = 1f,
            primary = true,
            tint = InkColors.Bronze,
            action = { onNavigate(MainTab.DAO, 1) }
        )
        s.sect == null && s.realm >= 1 -> GoalSpec(
            badge = tr(lang, "任务提示", "Quest"),
            title = tr(lang, "【宗门任务】择一仙门拜入，解锁秘术、俸禄与大比", "[Sect] Join a sect for arts, stipends & tournaments"),
            btnText = tr(lang, "立即前往", "Go"),
            prog = null,
            primary = false,
            tint = InkColors.Seal,
            action = { onNavigate(MainTab.SECT, 0) }
        )
        nextCave != null && s.stones >= nextCave.cost -> GoalSpec(
            badge = tr(lang, "任务提示", "Quest"),
            title = tr(lang, "【洞府任务】灵石充足，升至【${nextCave.name}】加速修炼", "[Cave] Upgrade cave to ${nextCave.name} for faster Qi"),
            btnText = tr(lang, "去升级", "Upgrade"),
            prog = 1f,
            primary = false,
            tint = InkColors.BronzeDark,
            action = onOpenCave
        )
        s.recipes.isEmpty() && s.realm >= 1 -> GoalSpec(
            badge = tr(lang, "任务提示", "Quest"),
            title = tr(lang, "【百艺任务】前往百艺尝试炼丹或铸器，加速修为成长", "[Crafts] Visit Crafts to brew pills or forge gear"),
            btnText = tr(lang, "前往百艺", "Go"),
            prog = null,
            primary = false,
            tint = InkColors.Teal,
            action = { onNavigate(MainTab.CRAFTS, 0) }
        )
        nextRealm != null -> GoalSpec(
            badge = tr(lang, "任务提示", "Quest"),
            title = tr(
                lang,
                "【修炼任务】积攒修为突破【${nextRealm.name}】(${s.cult}/${nextRealm.cult})",
                "[Cultivate] Gather Qi for ${I18n.realmLabel(lang, s.realm + 1, nextRealm.name)} (${s.cult}/${nextRealm.cult})"
            ),
            btnText = tr(lang, "去历练", "Explore"),
            prog = progress,
            primary = false,
            tint = InkColors.Jade,
            action = { onNavigate(MainTab.ADVENTURE, 0) }
        )
        else -> GoalSpec(
            badge = tr(lang, "任务提示", "Quest"),
            title = tr(lang, "【轮回任务】已登临绝顶，前往大道转世重修积攒功德", "[Ascend] Peak reached! Reincarnate at Dao for Karma"),
            btnText = tr(lang, "前往大道", "Go"),
            prog = 1f,
            primary = false,
            tint = InkColors.Plum,
            action = { onNavigate(MainTab.DAO, 0) }
        )
    }

    InkCard(
        containerColor = InkColors.CardSoft,
        borderColor = if (goal.primary) goal.tint.copy(alpha = 0.55f) else InkColors.Border,
        contentPadding = PaddingValues(horizontal = 12.dp, vertical = 10.dp),
        modifier = Modifier.testTag("milestone_goal_card")
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    InkBadge(
                        text = goal.badge,
                        containerColor = goal.tint.copy(alpha = 0.14f),
                        contentColor = goal.tint,
                        borderColor = goal.tint.copy(alpha = 0.38f)
                    )
                    if (goal.prog != null) {
                        Text(
                            "${(goal.prog * 100).toInt()}%",
                            style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                            color = goal.tint
                        )
                    }
                }
                Text(
                    text = goal.title,
                    style = MaterialTheme.typography.bodySmall.copy(lineHeight = 16.sp, fontWeight = FontWeight.Medium),
                    color = InkColors.InkStrong
                )
                if (goal.prog != null) {
                    InkProgressBar(progress = goal.prog, color = goal.tint, height = 5.dp)
                }
            }
            InkActionButton(
                text = goal.btnText,
                onClick = goal.action,
                primary = goal.primary,
                tint = goal.tint,
                testTag = "milestone_goal_action_btn"
            )
        }
    }
}

/**
 * Animated Bagua / Qi-Ring meditation orb for idle gameplay visual appeal.
 */
@Composable
private fun MeditateQiOrb(
    progress: Float,
    autoActive: Boolean,
    readyToBreak: Boolean,
    label: String,
    isEnglish: Boolean,
    onClick: () -> Unit
) {
    val inf = rememberInfiniteTransition(label = "qi_orb")
    val spin by inf.animateFloat(
        initialValue = 0f,
        targetValue = 360f,
        animationSpec = infiniteRepeatable(
            tween(durationMillis = if (autoActive) 7000 else 18000, easing = LinearEasing),
            RepeatMode.Restart
        ),
        label = "qi_spin"
    )
    val pulse by inf.animateFloat(
        initialValue = 0.94f,
        targetValue = 1.04f,
        animationSpec = infiniteRepeatable(
            tween(durationMillis = if (autoActive || readyToBreak) 1500 else 2800, easing = FastOutSlowInEasing),
            RepeatMode.Reverse
        ),
        label = "qi_pulse"
    )
    val ringColor = when {
        readyToBreak -> InkColors.Seal
        autoActive -> InkColors.Jade
        else -> InkColors.Jade.copy(alpha = 0.72f)
    }
    val trackColor = InkColors.ParchmentDeep
    val cornerGold = InkColors.CornerGold
    val innerBg = when {
        readyToBreak -> listOf(InkColors.Seal.copy(alpha = 0.22f), InkColors.CardBg, InkColors.BronzeSoftBg)
        else -> listOf(InkColors.Jade.copy(alpha = 0.20f), InkColors.CardBg, InkColors.JadeSoftBg)
    }

    Box(
        modifier = Modifier
            .size(116.dp)
            .clip(CircleShape)
            .testTag("meditate_button")
            .clickable(onClick = onClick),
        contentAlignment = Alignment.Center
    ) {
        Canvas(modifier = Modifier.fillMaxSize()) {
            val center = Offset(size.width / 2f, size.height / 2f)
            val outerR = size.minDimension / 2f - 4.dp.toPx()

            // Soft breathing aura halo
            drawCircle(
                color = ringColor.copy(alpha = if (autoActive || readyToBreak) 0.14f else 0.08f),
                radius = outerR * pulse,
                center = center
            )
            // Outer progress track
            val arcPad = 6.dp.toPx()
            val arcSize = Size(size.width - arcPad * 2f, size.height - arcPad * 2f)
            drawArc(
                color = trackColor,
                startAngle = -90f,
                sweepAngle = 360f,
                useCenter = false,
                topLeft = Offset(arcPad, arcPad),
                size = arcSize,
                style = Stroke(width = 3.5.dp.toPx(), cap = StrokeCap.Round)
            )
            // Realm progress arc
            drawArc(
                color = ringColor,
                startAngle = -90f,
                sweepAngle = 360f * progress.coerceIn(0f, 1f),
                useCenter = false,
                topLeft = Offset(arcPad, arcPad),
                size = arcSize,
                style = Stroke(width = 3.5.dp.toPx(), cap = StrokeCap.Round)
            )
            // Rotating subtle meridian orbit dots (8 trigrams motif)
            rotate(degrees = spin, pivot = center) {
                val dotR = outerR - 7.dp.toPx()
                for (i in 0 until 8) {
                    val rad = Math.toRadians(i * 45.0)
                    val dx = center.x + cos(rad).toFloat() * dotR
                    val dy = center.y + sin(rad).toFloat() * dotR
                    drawCircle(
                        color = if (i % 2 == 0) cornerGold.copy(alpha = 0.8f) else ringColor.copy(alpha = 0.55f),
                        radius = if (i % 2 == 0) 2.2.dp.toPx() else 1.5.dp.toPx(),
                        center = Offset(dx, dy)
                    )
                }
            }
        }

        // Inner tactile orb
        Box(
            modifier = Modifier
                .size(82.dp)
                .clip(CircleShape)
                .background(Brush.radialGradient(innerBg))
                .border(1.6.dp, ringColor, CircleShape),
            contentAlignment = Alignment.Center
        ) {
            Text(
                text = label,
                fontFamily = SerifDisplayFamily,
                fontWeight = FontWeight.Bold,
                fontSize = if (isEnglish) 11.sp else 16.sp,
                lineHeight = if (isEnglish) 13.sp else 19.sp,
                color = if (readyToBreak) InkColors.SealText else InkColors.JadeDark,
                textAlign = TextAlign.Center
            )
        }
    }
}
