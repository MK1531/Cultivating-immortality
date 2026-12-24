package com.example.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.R
import com.example.game.*
import com.example.ui.*
import com.example.ui.components.*
import com.example.ui.theme.InkColors
import com.example.ui.theme.SerifDisplayFamily
import kotlin.math.abs

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun AdventureScreen(ui: GameUiState, vm: GameViewModel, modifier: Modifier = Modifier) {
    val s = ui.game
    val lang = ui.lang
    var subTab by remember { mutableIntStateOf(0) }

    LazyColumn(
        modifier = modifier.fillMaxSize(),
        contentPadding = PaddingValues(14.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            RealmBanner(
                imageRes = R.drawable.ink_ancient_sanctum,
                title = tr(lang, "秘境历练", "Adventure & Realms"),
                subtitle = tr(
                    lang,
                    "战绩 ${s.battleWins} 胜 · 妖塔最高 ${s.towerBestFloor} 层 · 残图最高 ${s.roguelikeBestFloor} 层",
                    "Wins: ${s.battleWins} · Tower Best: ${s.towerBestFloor} · Sanctum: ${s.roguelikeBestFloor}"
                ),
                sealChar = "历"
            )
        }

        // Embedded active BattlePanel overrides subtabs while fighting
        if (ui.activeBattle != null) {
            item { BattlePanel(ui = ui, vm = vm) }
            return@LazyColumn
        }

        item {
            SubTabRow(
                labels = listOf(tr(lang, "秘境", "Zones"), tr(lang, "残图", "Grid"), tr(lang, "妖塔", "Tower"), tr(lang, "功法", "Skills")),
                selectedIndex = subTab,
                onSelect = { subTab = it },
                testTagPrefix = "adv_subtab"
            )
        }

        when (subTab) {
            0 -> {
                if (s.curZone >= 0) {
                    val zone = GameData.ZONES.getOrElse(s.curZone) { GameData.ZONES.first() }
                    item {
                        InkCard(borderColor = InkColors.Seal.copy(0.55f)) {
                            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(I18n.zoneName(lang, s.curZone, zone.name), style = MaterialTheme.typography.titleMedium, color = InkColors.SealText)
                                    Text(I18n.zoneDesc(lang, s.curZone, zone.desc), style = MaterialTheme.typography.bodySmall, color = InkColors.InkMuted)
                                }
                                InkBadge(tr(lang, "第 ${s.zoneFloor + 1}/${zone.floors} 层", "F${s.zoneFloor + 1}/${zone.floors}"), InkColors.SealTint, InkColors.SealText, InkColors.Seal)
                            }
                            Spacer(Modifier.height(8.dp))
                            InkProgressBar(progress = (s.zoneFloor.toFloat() / zone.floors.coerceAtLeast(1)), color = InkColors.Seal, height = 8.dp)
                            Spacer(Modifier.height(10.dp))
                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                InkActionButton(
                                    text = tr(lang, "深入探索 (15体)", "Explore (15)"),
                                    onClick = { vm.cmdExploreZone() },
                                    enabled = s.exploreEnergy >= 15,
                                    primary = true,
                                    tint = InkColors.Seal,
                                    icon = Icons.Rounded.Explore,
                                    modifier = Modifier.weight(1f),
                                    testTag = "explore_zone_btn"
                                )
                                InkActionButton(
                                    text = tr(lang, "撤离", "Leave"),
                                    onClick = { vm.leaveZone() },
                                    tint = InkColors.InkMuted
                                )
                            }
                        }
                    }
                }
                itemsIndexed(GameData.ZONES) { idx, z ->
                    val unlocked = s.realm >= z.minRealm
                    val active = s.curZone == idx
                    InkCard(
                        contentPadding = PaddingValues(12.dp),
                        borderColor = if (active) InkColors.Seal else InkColors.Border
                    ) {
                        Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text(I18n.zoneName(lang, idx, z.name), style = MaterialTheme.typography.titleSmall, color = if (unlocked) InkColors.Ink else InkColors.InkDisabled)
                                Text(I18n.zoneDesc(lang, idx, z.desc), style = MaterialTheme.typography.bodySmall, color = InkColors.InkMuted)
                                Text(
                                    tr(lang, "需 ${GameData.REALMS[z.minRealm].name} · 共 ${z.floors} 层 · 首领：${z.boss.name}", "Req: ${I18n.realmLabel(lang, z.minRealm, GameData.REALMS[z.minRealm].name)} · ${z.floors}F"),
                                    style = MaterialTheme.typography.labelSmall,
                                    color = if (unlocked) InkColors.BronzeDark else InkColors.Seal
                                )
                            }
                            Spacer(Modifier.width(8.dp))
                            InkActionButton(
                                text = if (active) tr(lang, "所在", "Here") else tr(lang, "进入", "Enter"),
                                onClick = { vm.enterZone(idx) },
                                enabled = unlocked && !active,
                                primary = unlocked && !active,
                                tint = InkColors.Jade
                            )
                        }
                        if (z.loot.isNotEmpty()) {
                            Spacer(Modifier.height(6.dp))
                            FlowRow(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(5.dp),
                                verticalArrangement = Arrangement.spacedBy(5.dp)
                            ) {
                                z.loot.take(5).forEach { lt ->
                                    InkBadge(
                                        text = I18n.itemName(lang, lt.id, lt.name),
                                        containerColor = InkColors.CardSoft,
                                        contentColor = InkColors.InkMuted,
                                        borderColor = InkColors.BorderSoft
                                    )
                                }
                                if (z.loot.size > 5) {
                                    InkBadge(
                                        text = "+${z.loot.size - 5}",
                                        containerColor = InkColors.CardSoft,
                                        contentColor = InkColors.InkFaint,
                                        borderColor = InkColors.BorderSoft
                                    )
                                }
                            }
                        }
                    }
                }
            }
            1 -> item {
                val grid = ui.realmGrid
                if (grid == null) {
                    InkCard {
                        Text(tr(lang, "残图秘境 · 迷雾探幽", "Fogged Sanctum (5×5 Grid)"), style = MaterialTheme.typography.titleMedium, color = InkColors.Ink)
                        Spacer(Modifier.height(4.dp))
                        Text(
                            tr(lang, "步步为营揭开 5×5 宣纸迷雾，寻获宝箱、灵泉、祭坛与登阶石梯。", "Reveal fogged tiles step by step for chests, shrines, altars, and stairs."),
                            style = MaterialTheme.typography.bodySmall,
                            color = InkColors.InkMuted
                        )
                        Spacer(Modifier.height(10.dp))
                        InkActionButton(
                            text = tr(lang, "展开残图秘境", "Enter Fogged Sanctum"),
                            onClick = { vm.startSecretRealm() },
                            primary = true,
                            tint = InkColors.Teal,
                            icon = Icons.Rounded.GridOn,
                            modifier = Modifier.fillMaxWidth(),
                            testTag = "start_realm_grid_btn"
                        )
                    }
                } else {
                    SecretRealmGridCard(grid = grid, lang = lang, onStep = { x, y -> vm.stepSecretRealm(x, y) }, onRetreat = { vm.retreatSecretRealm() })
                }
            }
            2 -> item {
                val f = s.towerFloor
                val isBoss = f % 5 == 0
                InkCard(borderColor = if (isBoss) InkColors.Seal else InkColors.BorderStrong) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Column {
                            Text(tr(lang, "无尽镇妖塔", "Endless Demon Tower"), style = MaterialTheme.typography.titleMedium, color = InkColors.Ink)
                            Text(tr(lang, "当前挑战：第 $f 层${if (isBoss) "（妖王首领）" else ""}", "Current Floor: $f${if (isBoss) " (Boss)" else ""}"), style = MaterialTheme.typography.bodySmall, color = if (isBoss) InkColors.SealText else InkColors.InkMuted)
                        }
                        InkBadge("BEST ${s.towerBestFloor}", InkColors.BronzeSoftBg, InkColors.BronzeDark, InkColors.Bronze)
                    }
                    Spacer(Modifier.height(12.dp))
                    Text(
                        tr(lang, "每 5 层镇守妖王，击败可额外获得【因果功德】+1 及【星辰银】。", "Every 5th floor guards a Boss yielding +1 Karma and Star Silver."),
                        style = MaterialTheme.typography.bodySmall,
                        color = InkColors.InkMuted
                    )
                    Spacer(Modifier.height(12.dp))
                    InkActionButton(
                        text = tr(lang, "迎战第 $f 层", "Challenge Floor $f"),
                        onClick = { vm.cmdChallengeTower() },
                        primary = true,
                        tint = if (isBoss) InkColors.Seal else InkColors.Teal,
                        icon = Icons.Rounded.Gavel,
                        modifier = Modifier.fillMaxWidth(),
                        testTag = "challenge_tower_btn"
                    )
                }
            }
            3 -> items(GameData.SKILLS) { sk ->
                val lv = s.skillLv[sk.id] ?: 1
                val cost = lv * 180L
                val unlocked = s.realm >= sk.minRealm
                InkCard(contentPadding = PaddingValues(12.dp)) {
                    Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
                        Column(modifier = Modifier.weight(1f)) {
                            Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                                Text(sk.name, style = MaterialTheme.typography.titleSmall, color = if (unlocked) InkColors.Ink else InkColors.InkDisabled)
                                InkBadge("Lv.$lv/${sk.maxLevel}", InkColors.JadeTint, InkColors.JadeText)
                            }
                            Text(sk.desc, style = MaterialTheme.typography.bodySmall, color = InkColors.InkMuted)
                            Text(tr(lang, "灵力消耗：${sk.spCost} · 需 ${GameData.REALMS[sk.minRealm].name}", "SP: ${sk.spCost} · Req Realm ${sk.minRealm}"), style = MaterialTheme.typography.labelSmall, color = InkColors.InkFaint)
                        }
                        Spacer(Modifier.width(8.dp))
                        if (lv < sk.maxLevel) {
                            InkActionButton(
                                text = tr(lang, "升级\n${cost}石", "Up $cost"),
                                onClick = { vm.cmdUpgradeSkill(sk.id) },
                                enabled = unlocked && s.stones >= cost,
                                tint = InkColors.Bronze
                            )
                        } else {
                            InkBadge(tr(lang, "圆满", "Max"), InkColors.BronzeSoftBg, InkColors.BronzeDark)
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun BattlePanel(ui: GameUiState, vm: GameViewModel) {
    val b = ui.activeBattle ?: return
    val s = ui.game
    val lang = ui.lang
    val maxHp = StatsCalc.calcMaxHp(s)
    val maxSp = StatsCalc.calcMaxSp(s)
    val usablePills = listOf("herb", "herb_adv", "herb_spirit", "pill_spirit", "pill_qi", "pill_life")
        .filter { (s.inv.find { e -> e.id == it }?.qty ?: 0) > 0 }

    val myPower = StatsCalc.calcAtk(s) * 2 + StatsCalc.calcDef(s) + maxHp / 10
    val foePower = b.atk * 2 + b.def + b.maxHp / 10
    val threatLabel = when {
        myPower >= foePower * 1.4 -> tr(lang, "稳胜", "Easy") to InkColors.JadeText
        myPower >= foePower * 0.9 -> tr(lang, "势均", "Even") to InkColors.BronzeDark
        else -> tr(lang, "险战", "Risky") to InkColors.SealText
    }

    InkCard(borderColor = InkColors.Seal, borderWidth = 1.5.dp, containerColor = InkColors.CardBg) {
        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.weight(1f)) {
                VermilionSeal(if (b.isBoss) "王" else "战", size = 34.dp, color = InkColors.Seal)
                Column {
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                        Text(b.name, style = MaterialTheme.typography.titleMedium, color = InkColors.SealText)
                        InkBadge(threatLabel.first, threatLabel.second.copy(alpha = 0.12f), threatLabel.second, threatLabel.second.copy(alpha = 0.35f))
                    }
                    Text(tr(lang, "第 ${b.round} 回合 · 攻 ${b.atk} 防 ${b.def}", "Round ${b.round} · ATK ${b.atk} DEF ${b.def}"), style = MaterialTheme.typography.labelSmall, color = InkColors.InkMuted)
                }
            }
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                if (b.shieldTurns > 0) {
                    InkBadge(tr(lang, "护 ${b.shieldTurns}", "Shield ${b.shieldTurns}"), InkColors.TealTint, InkColors.Teal, InkColors.Teal.copy(0.45f))
                }
                InkBadge("${b.hp} / ${b.maxHp}", InkColors.SealTint, InkColors.SealText, InkColors.Seal)
            }
        }
        Spacer(Modifier.height(8.dp))
        InkProgressBar(progress = b.hp.toFloat() / b.maxHp.coerceAtLeast(1), color = InkColors.Seal, height = 10.dp)
        Spacer(Modifier.height(10.dp))

        // Player bars
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
            Column(modifier = Modifier.weight(1f)) {
                Text(tr(lang, "气血 ${s.hp}/$maxHp", "HP ${s.hp}/$maxHp"), style = MaterialTheme.typography.labelSmall, color = InkColors.JadeText)
                InkProgressBar(s.hp.toFloat() / maxHp.coerceAtLeast(1), InkColors.Jade, height = 7.dp)
            }
            Column(modifier = Modifier.weight(1f)) {
                Text(tr(lang, "灵力 ${s.sp}/$maxSp", "SP ${s.sp}/$maxSp"), style = MaterialTheme.typography.labelSmall, color = InkColors.Sky)
                InkProgressBar(s.sp.toFloat() / maxSp.coerceAtLeast(1), InkColors.Sky, height = 7.dp)
            }
        }

        Spacer(Modifier.height(10.dp))
        Surface(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(8.dp),
            color = InkColors.ParchmentSlate,
            border = BorderStroke(0.8.dp, InkColors.BorderSoft)
        ) {
            Column(modifier = Modifier.padding(10.dp), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                b.battleLog.takeLast(5).forEach { entry ->
                    Text(
                        entry.text,
                        style = MaterialTheme.typography.bodySmall,
                        color = when (entry.tone) {
                            "player" -> InkColors.JadeDark
                            "enemy" -> InkColors.Seal
                            "heal" -> InkColors.JadeText
                            "gold" -> InkColors.BronzeDark
                            else -> InkColors.InkMuted
                        }
                    )
                }
            }
        }

        Spacer(Modifier.height(10.dp))
        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            InkActionButton(tr(lang, "普攻", "Attack"), { vm.cmdBattleAction("attack") }, primary = true, tint = InkColors.Seal, modifier = Modifier.weight(1f), testTag = "battle_attack_btn")
            InkActionButton(if (ui.autoBattle) tr(lang, "自动:开", "Auto:ON") else tr(lang, "自动", "Auto"), { vm.cmdToggleAutoBattle() }, primary = ui.autoBattle, tint = InkColors.Jade, modifier = Modifier.weight(0.8f), testTag = "battle_auto_btn")
            InkActionButton(tr(lang, "遁逃", "Flee"), { vm.cmdFleeBattle() }, tint = InkColors.InkMuted, modifier = Modifier.weight(0.7f))
        }
        Spacer(Modifier.height(4.dp))
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            FilterChip(
                selected = ui.autoSkill,
                onClick = { vm.cmdToggleAutoSkill() },
                label = { Text(tr(lang, "智能技能", "Auto Skill"), maxLines = 1) },
                leadingIcon = {
                    Icon(
                        if (ui.autoSkill) Icons.Rounded.AutoFixHigh else Icons.Rounded.DoNotDisturbOn,
                        contentDescription = null,
                        modifier = Modifier.size(16.dp)
                    )
                },
                modifier = Modifier.weight(1f).heightIn(min = 48.dp).testTag("battle_auto_skill_chip")
            )
            FilterChip(
                selected = ui.autoPotion,
                onClick = { vm.cmdToggleAutoPotion() },
                label = { Text(tr(lang, "自动喝药", "Auto Pill"), maxLines = 1) },
                leadingIcon = {
                    Icon(
                        if (ui.autoPotion) Icons.Rounded.LocalHospital else Icons.Rounded.DoNotDisturbOn,
                        contentDescription = null,
                        modifier = Modifier.size(16.dp)
                    )
                },
                modifier = Modifier.weight(1f).heightIn(min = 48.dp).testTag("battle_auto_pill_chip")
            )
        }

        val unlockedSkills = GameData.SKILLS.filter { s.realm >= it.minRealm }.take(4)
        if (unlockedSkills.isNotEmpty()) {
            Spacer(Modifier.height(8.dp))
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                unlockedSkills.forEach { sk ->
                    InkActionButton(
                        text = "${sk.name.take(3)}\n${sk.spCost}",
                        onClick = { vm.cmdBattleAction(sk.id) },
                        enabled = s.sp >= sk.spCost,
                        tint = InkColors.Teal,
                        modifier = Modifier.weight(1f)
                    )
                }
            }
        }

        if (usablePills.isNotEmpty()) {
            Spacer(Modifier.height(8.dp))
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                usablePills.take(3).forEach { pid ->
                    val qty = s.inv.find { it.id == pid }?.qty ?: 0
                    InkActionButton(
                        text = "${GameData.ITEM_MAP[pid]?.name?.take(3) ?: pid}×$qty",
                        onClick = { vm.cmdUseBattlePill(pid) },
                        tint = InkColors.Bronze,
                        modifier = Modifier.weight(1f)
                    )
                }
            }
        }
    }
}

@Composable
private fun SecretRealmGridCard(
    grid: RealmGridState,
    lang: Lang,
    onStep: (Int, Int) -> Unit,
    onRetreat: () -> Unit
) {
    InkCard {
        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
            Text(tr(lang, "残图第 ${grid.floor} 层", "Sanctum Floor ${grid.floor}"), style = MaterialTheme.typography.titleMedium, color = InkColors.Teal)
            InkBadge(tr(lang, "战利：${grid.haulStones}石", "Haul: ${grid.haulStones}"), InkColors.BronzeSoftBg, InkColors.BronzeDark, InkColors.Bronze)
        }
        Spacer(Modifier.height(4.dp))
        Text(
            tr(lang, "道=我 · 雾=未探 · 宝=宝箱 · 泉=灵泉 · 妖=妖傀 · 阶=下层", "Click adjacent lit tiles: 宝=Chest · 泉=Shrine · 妖=Foe · 阶=Exit"),
            style = MaterialTheme.typography.labelSmall,
            color = InkColors.InkFaint
        )
        grid.statusMessage?.let {
            Spacer(Modifier.height(4.dp))
            Text(it, style = MaterialTheme.typography.bodySmall, color = InkColors.JadeText)
        }
        Spacer(Modifier.height(10.dp))
        Column(verticalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.fillMaxWidth()) {
            for (y in 0 until grid.size) {
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.fillMaxWidth()) {
                    for (x in 0 until grid.size) {
                        val tile = grid.tiles[y][x]
                        val isPlayer = x == grid.playerX && y == grid.playerY
                        val adjacent = abs(x - grid.playerX) + abs(y - grid.playerY) == 1
                        val label = when {
                            isPlayer -> "道"
                            !tile.revealed -> "雾"
                            tile.cleared && tile.type != RealmTileType.STAIRS -> "·"
                            else -> when (tile.type) {
                                RealmTileType.START -> "入"
                                RealmTileType.CHEST -> "宝"
                                RealmTileType.SHRINE -> "泉"
                                RealmTileType.ENEMY -> "妖"
                                RealmTileType.ALTAR -> "坛"
                                RealmTileType.TRAP -> "险"
                                RealmTileType.STAIRS -> "阶"
                                RealmTileType.BOSS -> "王"
                                RealmTileType.EMPTY -> "空"
                            }
                        }
                        val bg = when {
                            isPlayer -> InkColors.Seal
                            !tile.revealed -> InkColors.ParchmentDeep
                            tile.type == RealmTileType.STAIRS -> InkColors.BronzeSoftBg
                            tile.type == RealmTileType.CHEST && !tile.cleared -> InkColors.BronzeTint
                            tile.type == RealmTileType.ENEMY && !tile.cleared -> InkColors.SealTint
                            tile.type == RealmTileType.BOSS && !tile.cleared -> InkColors.SealTint
                            tile.type == RealmTileType.SHRINE && !tile.cleared -> InkColors.JadeSoftBg
                            else -> InkColors.CardSoft
                        }
                        val fg = when {
                            isPlayer -> InkColors.IvoryText
                            !tile.revealed -> InkColors.InkFaint
                            tile.type == RealmTileType.ENEMY || tile.type == RealmTileType.BOSS -> InkColors.SealText
                            tile.type == RealmTileType.STAIRS || tile.type == RealmTileType.CHEST -> InkColors.BronzeDark
                            tile.type == RealmTileType.SHRINE -> InkColors.JadeDark
                            else -> InkColors.InkMuted
                        }
                        Box(
                            modifier = Modifier
                                .weight(1f)
                                .aspectRatio(1f)
                                .minimumInteractiveComponentSize()
                                .clip(RoundedCornerShape(8.dp))
                                .background(bg)
                                .border(if (adjacent) 1.5.dp else 0.8.dp, if (adjacent) InkColors.Jade else InkColors.Border, RoundedCornerShape(8.dp))
                                .clickable(enabled = adjacent) { onStep(x, y) },
                            contentAlignment = Alignment.Center
                        ) {
                            Text(label, fontFamily = SerifDisplayFamily, fontWeight = FontWeight.Bold, fontSize = 15.sp, color = fg)
                        }
                    }
                }
            }
        }
        Spacer(Modifier.height(10.dp))
        InkActionButton(tr(lang, "携宝撤离", "Retreat Safely"), onRetreat, tint = InkColors.Seal, modifier = Modifier.fillMaxWidth())
    }
}
