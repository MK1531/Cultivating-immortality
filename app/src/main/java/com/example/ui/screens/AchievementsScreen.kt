package com.example.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.DoneAll
import androidx.compose.material.icons.rounded.EmojiEvents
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
fun AchievementsScreen(ui: GameUiState, vm: GameViewModel, modifier: Modifier = Modifier) {
    val s = ui.game
    val lang = ui.lang
    var filter by remember { mutableIntStateOf(0) }
    val doneCount = GameData.ACHIEVEMENTS.count { vm.isAchDone(it.id) }
    val claimableCount = GameData.ACHIEVEMENTS.count { vm.isAchDone(it.id) && it.id !in s.claimedAchievements }

    val filtered = GameData.ACHIEVEMENTS.filter { ach ->
        val done = vm.isAchDone(ach.id)
        val claimed = ach.id in s.claimedAchievements
        when (filter) {
            1 -> done && !claimed
            2 -> !done
            3 -> claimed
            else -> true
        }
    }

    LazyColumn(
        modifier = modifier.fillMaxSize(),
        contentPadding = PaddingValues(14.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        item {
            RealmBanner(
                imageRes = R.drawable.ink_sect_pavilion,
                title = tr(lang, "仙途成就", "Achievements"),
                subtitle = tr(lang, "已达成 $doneCount / ${GameData.ACHIEVEMENTS.size} · 待领取 $claimableCount", "Completed $doneCount / ${GameData.ACHIEVEMENTS.size}"),
                sealChar = "功"
            )
        }
        item {
            InkActionButton(
                text = if (claimableCount > 0) tr(lang, "一键领取全部 ($claimableCount)", "Claim All ($claimableCount)") else tr(lang, "暂无待领成就", "All Claimed"),
                onClick = { vm.claimAllAchievements() },
                enabled = claimableCount > 0,
                primary = claimableCount > 0,
                tint = InkColors.Bronze,
                icon = Icons.Rounded.DoneAll,
                modifier = Modifier.fillMaxWidth(),
                testTag = "claim_all_achievements_btn"
            )
        }
        item {
            SubTabRow(
                labels = listOf(
                    tr(lang, "全部", "All"),
                    tr(lang, "待领", "Claim"),
                    tr(lang, "未成", "Locked"),
                    tr(lang, "已领", "Done")
                ),
                selectedIndex = filter,
                onSelect = { filter = it },
                badgeDots = if (claimableCount > 0) setOf(1) else emptySet(),
                testTagPrefix = "ach_filter"
            )
        }
        if (filtered.isEmpty()) {
            item {
                EmptyHintCard(
                    icon = Icons.Rounded.EmojiEvents,
                    text = tr(lang, "当前筛选下暂无成就记录。", "No achievements in this filter.")
                )
            }
        } else {
            items(filtered, key = { it.id }) { ach ->
                val done = vm.isAchDone(ach.id)
                val claimed = ach.id in s.claimedAchievements
                InkCard(
                    contentPadding = PaddingValues(12.dp),
                    borderColor = if (done && !claimed) InkColors.Bronze else InkColors.Border,
                    containerColor = if (done) InkColors.CardBg else InkColors.CardSoft
                ) {
                    Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        VermilionSeal(ach.icon, size = 34.dp, color = if (done) InkColors.BronzeDark else InkColors.InkDisabled, filled = done)
                        Column(modifier = Modifier.weight(1f)) {
                            Text(ach.name, style = MaterialTheme.typography.titleSmall, color = if (done) InkColors.Ink else InkColors.InkMuted)
                            Text(ach.desc, style = MaterialTheme.typography.bodySmall, color = InkColors.InkMuted)
                            Text(tr(lang, "赏灵石 +${ach.reward}", "Reward: +${ach.reward} Stones"), style = MaterialTheme.typography.labelSmall, color = InkColors.BronzeDark)
                        }
                        when {
                            claimed -> InkBadge(tr(lang, "已领", "Claimed"), InkColors.JadeSoftBg, InkColors.JadeDark, InkColors.Jade)
                            done -> InkActionButton(tr(lang, "领取", "Claim"), { vm.claimAchievement(ach.id, ach.reward) }, primary = true, tint = InkColors.Bronze)
                            else -> InkBadge(tr(lang, "未成", "Locked"))
                        }
                    }
                }
            }
        }
    }
}
