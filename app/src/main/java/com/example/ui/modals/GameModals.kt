package com.example.ui.modals

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.ContentCopy
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import com.example.game.*
import com.example.ui.*
import com.example.ui.components.*
import com.example.ui.theme.InkColors
import com.example.ui.theme.SerifDisplayFamily
import kotlin.math.floor
import kotlin.math.roundToInt

@Composable
internal fun InkModalShell(
    title: String,
    onDismiss: () -> Unit,
    dismissible: Boolean = true,
    content: @Composable ColumnScope.() -> Unit
) {
    BackHandler(enabled = true) { if (dismissible) onDismiss() }
    Dialog(
        onDismissRequest = { if (dismissible) onDismiss() },
        properties = DialogProperties(usePlatformDefaultWidth = false, dismissOnBackPress = dismissible, dismissOnClickOutside = dismissible)
    ) {
        Surface(
            modifier = Modifier
                .fillMaxWidth(0.94f)
                .widthIn(max = 560.dp)
                .heightIn(max = 680.dp),
            shape = RoundedCornerShape(16.dp),
            color = InkColors.ParchmentBg,
            border = BorderStroke(1.2.dp, InkColors.BorderStrong)
        ) {
            Column(modifier = Modifier.padding(16.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = title,
                        style = MaterialTheme.typography.titleLarge.copy(fontFamily = SerifDisplayFamily, fontWeight = FontWeight.Bold),
                        color = InkColors.Ink
                    )
                    if (dismissible) {
                        IconButton(onClick = onDismiss) {
                            Icon(Icons.Rounded.Close, contentDescription = "Close", tint = InkColors.InkMuted)
                        }
                    }
                }
                HorizontalDivider(color = InkColors.BorderSoft, modifier = Modifier.padding(vertical = 8.dp))
                content()
            }
        }
    }
}

@Composable
fun InventoryModal(ui: GameUiState, vm: GameViewModel) {
    val s = ui.game
    val lang = ui.lang
    var filter by remember { mutableIntStateOf(0) }
    val filtered = s.inv.filter { entry ->
        val d = GameData.ITEM_MAP[entry.id] ?: return@filter false
        when (filter) {
            1 -> d.effect in listOf("atk", "def", "hp", "eff")
            2 -> d.effect in listOf("cult", "heal", "fullHeal", "spHeal", "spBoost", "energy", "btBoost", "bone", "luck", "dao")
            3 -> d.effect in listOf("mat", "hm", "recipe", "blueprint") || entry.id.startsWith("ore_") || entry.id.startsWith("stone_") || entry.id.startsWith("herb")
            else -> true
        }
    }

    InkModalShell(tr(lang, "储物乾坤袋", "Inventory"), onDismiss = { vm.closeModal() }) {
        // Equipped summary strip
        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            listOf(
                tr(lang, "兵刃", "Wpn") to s.equipped.weapon,
                tr(lang, "护甲", "Arm") to s.equipped.armor,
                tr(lang, "戒符", "Ring") to s.equipped.ring,
                tr(lang, "法宝", "Acc") to s.equipped.accessory
            ).forEach { (lbl, id) ->
                val name = id?.let { GameData.ITEM_MAP[it]?.name } ?: tr(lang, "空", "—")
                StatMiniChip(lbl, name.take(4), if (id != null) InkColors.JadeText else InkColors.InkFaint, Modifier.weight(1f))
            }
        }
        Spacer(Modifier.height(10.dp))
        SubTabRow(
            labels = listOf(tr(lang, "全部", "All"), tr(lang, "装备", "Gear"), tr(lang, "丹药", "Pills"), tr(lang, "材料", "Mats")),
            selectedIndex = filter,
            onSelect = { filter = it },
            testTagPrefix = "inv_filter"
        )
        Spacer(Modifier.height(10.dp))
        if (filtered.isEmpty()) {
            Box(Modifier.fillMaxWidth().padding(vertical = 32.dp), contentAlignment = Alignment.Center) {
                Text(tr(lang, "囊中空空如也", "Empty"), color = InkColors.InkFaint)
            }
        } else {
            LazyColumn(modifier = Modifier.weight(1f, fill = false), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                items(filtered, key = { it.id }) { entry ->
                    val def = GameData.ITEM_MAP[entry.id] ?: return@items
                    val isGear = def.effect in listOf("atk", "def", "hp", "eff")
                    val usable = isGear || def.effect !in listOf("mat")
                    InkCard(contentPadding = PaddingValues(10.dp)) {
                        Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text("${I18n.itemName(lang, entry.id, def.name)} ×${entry.qty}", style = MaterialTheme.typography.titleSmall, color = InkColors.Ink)
                                Text(I18n.itemDesc(lang, entry.id, def.desc), style = MaterialTheme.typography.bodySmall, color = InkColors.InkMuted)
                            }
                            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                if (usable) {
                                    InkActionButton(if (isGear) tr(lang, "装备", "Equip") else tr(lang, "使用", "Use"), { vm.useOrEquipItem(entry.id) }, primary = true, tint = InkColors.Jade)
                                }
                                InkActionButton(tr(lang, "售", "Sell"), { vm.sellItem(entry.id, 1) }, tint = InkColors.Bronze)
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun ShopModal(ui: GameUiState, vm: GameViewModel) {
    val s = ui.game
    val lang = ui.lang
    var tab by remember { mutableIntStateOf(0) }
    val discount = if (s.activeCompanion == "ziling") 0.9 else 1.0
    val windowIdx = ui.nowMs / AuctionData.ROTATE_MS
    val remSec = ((AuctionData.ROTATE_MS - (ui.nowMs % AuctionData.ROTATE_MS)) / 1000L).coerceAtLeast(0L)
    val lots = remember(s.realm, windowIdx, s.auctionManualSeedOffset) {
        AuctionData.generateBatch(s.realm, windowIdx + s.auctionManualSeedOffset * 131L)
    }

    InkModalShell(tr(lang, "坊市与珍宝拍行", "Market & Auction"), onDismiss = { vm.closeModal() }) {
        SubTabRow(
            labels = listOf(tr(lang, "仙坊百货", "Shop"), tr(lang, "限时拍行", "Auction")),
            selectedIndex = tab,
            onSelect = { tab = it },
            testTagPrefix = "shop_tab"
        )
        Spacer(Modifier.height(8.dp))
        Text(
            tr(lang, "持有灵石：${s.stones}${if (discount < 1.0) " (仙友九折)" else ""}", "Stones: ${s.stones}${if (discount < 1.0) " (10% off)" else ""}"),
            style = MaterialTheme.typography.labelLarge,
            color = InkColors.BronzeDark
        )
        Spacer(Modifier.height(8.dp))
        if (tab == 0) {
            LazyColumn(modifier = Modifier.weight(1f, fill = false), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                items(GameData.ITEMS, key = { it.id }) { item ->
                    val cost = floor(item.price * discount).toLong()
                    InkCard(contentPadding = PaddingValues(10.dp)) {
                        Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text(I18n.itemName(lang, item.id, item.name), style = MaterialTheme.typography.titleSmall, color = InkColors.Ink)
                                Text(I18n.itemDesc(lang, item.id, item.desc), style = MaterialTheme.typography.bodySmall, color = InkColors.InkMuted)
                            }
                            InkActionButton(tr(lang, "$cost 石", "$cost"), { vm.buyShopItem(item) }, enabled = s.stones >= cost, primary = true, tint = InkColors.Bronze)
                        }
                    }
                }
            }
        } else {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                Text(tr(lang, "下轮刷新：${remSec / 60}:${"%02d".format(remSec % 60)}", "Next batch: ${remSec / 60}:${"%02d".format(remSec % 60)}"), style = MaterialTheme.typography.bodySmall, color = InkColors.InkMuted)
                InkActionButton(tr(lang, "刷新 (50石)", "Refresh (50)"), { vm.refreshAuction() }, enabled = s.stones >= 50, tint = InkColors.Teal, icon = Icons.Rounded.Refresh)
            }
            Spacer(Modifier.height(8.dp))
            LazyColumn(modifier = Modifier.weight(1f, fill = false), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                items(lots, key = { it.lotId }) { lot ->
                    val sold = lot.lotId in s.auctionBoughtIds
                    InkCard(contentPadding = PaddingValues(10.dp), borderColor = if (sold) InkColors.BorderSoft else InkColors.Bronze) {
                        Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
                            Column(modifier = Modifier.weight(1f)) {
                                Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                                    Text("${I18n.itemName(lang, lot.item.id, lot.item.name)} ×${lot.qty}", style = MaterialTheme.typography.titleSmall, color = InkColors.Ink)
                                    InkBadge("-${lot.discountPct}%", InkColors.SealTint, InkColors.SealText)
                                }
                                Text(tr(lang, lot.tagZh, lot.tagEn) + " · 原价 ${lot.originalPrice}", style = MaterialTheme.typography.bodySmall, color = InkColors.InkMuted)
                            }
                            if (sold) InkBadge(tr(lang, "已拍得", "Sold"), InkColors.JadeSoftBg, InkColors.JadeDark)
                            else InkActionButton(tr(lang, "${lot.bidPrice} 石", "${lot.bidPrice}"), { vm.buyAuctionLot(lot) }, enabled = s.stones >= lot.bidPrice, primary = true, tint = InkColors.Seal)
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun CaveModal(ui: GameUiState, vm: GameViewModel) {
    val s = ui.game
    val lang = ui.lang
    val cur = GameData.CAVE_LEVELS.getOrElse(s.caveLv) { GameData.CAVE_LEVELS.first() }
    val next = GameData.CAVE_LEVELS.getOrNull(s.caveLv + 1)

    InkModalShell(tr(lang, "洞府福地", "Cave Abode"), onDismiss = { vm.closeModal() }) {
        InkCard {
            Text(tr(lang, "当前：${cur.name}", "Current: ${cur.name}"), style = MaterialTheme.typography.titleMedium, color = InkColors.JadeDark)
            Spacer(Modifier.height(6.dp))
            Text(tr(lang, "修炼加成 +${(cur.cultBonus * 100).roundToInt()}% · 歇息恢复 +${(cur.restBonus * 100).roundToInt()}% · 采集 +${(cur.gatherBonus * 100).roundToInt()}%", "Cult +${(cur.cultBonus * 100).roundToInt()}% · Rest +${(cur.restBonus * 100).roundToInt()}% · Gather +${(cur.gatherBonus * 100).roundToInt()}%"), style = MaterialTheme.typography.bodySmall, color = InkColors.InkMuted)
        }
        Spacer(Modifier.height(12.dp))
        if (next != null) {
            InkCard(borderColor = InkColors.Bronze) {
                Text(tr(lang, "下一阶：${next.name}", "Next: ${next.name}"), style = MaterialTheme.typography.titleSmall, color = InkColors.BronzeDark)
                Text(tr(lang, "修炼 +${(next.cultBonus * 100).roundToInt()}% · 歇息 +${(next.restBonus * 100).roundToInt()}% · 采集 +${(next.gatherBonus * 100).roundToInt()}%", "Cult +${(next.cultBonus * 100).roundToInt()}%"), style = MaterialTheme.typography.bodySmall, color = InkColors.InkMuted)
                Spacer(Modifier.height(10.dp))
                InkActionButton(tr(lang, "晋升洞府 (${next.cost} 灵石)", "Upgrade (${next.cost} Stones)"), { vm.upgradeCave() }, enabled = s.stones >= next.cost, primary = true, tint = InkColors.Bronze, modifier = Modifier.fillMaxWidth())
            }
        } else {
            Text(tr(lang, "已达洞天福地极境！", "Maximum cave tier reached!"), color = InkColors.BronzeDark)
        }
    }
}

@Composable
fun FormationsModal(ui: GameUiState, vm: GameViewModel) {
    val s = ui.game
    val lang = ui.lang
    val syns = StatsCalc.getActiveSynergies(s.activeFormations)

    InkModalShell(tr(lang, "护山大阵与共鸣", "Formations & Synergies"), onDismiss = { vm.closeModal() }) {
        if (syns.isNotEmpty()) {
            syns.forEach { syn ->
                InkCard(containerColor = InkColors.PlumTint, borderColor = InkColors.Plum, contentPadding = PaddingValues(10.dp)) {
                    Text("${syn.icon} ${syn.name}（${syn.bonusLabels.joinToString(" · ")}）", style = MaterialTheme.typography.titleSmall, color = InkColors.Plum)
                }
                Spacer(Modifier.height(6.dp))
            }
        }
        LazyColumn(modifier = Modifier.weight(1f, fill = false), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            items(GameData.FORMATIONS) { f ->
                val on = f.id in s.activeFormations
                val matName = GameData.ITEM_MAP[f.matId]?.name ?: f.matId
                InkCard(contentPadding = PaddingValues(10.dp), borderColor = if (on) InkColors.Plum else InkColors.Border) {
                    Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(f.name, style = MaterialTheme.typography.titleSmall, color = InkColors.Ink)
                            Text(f.desc, style = MaterialTheme.typography.bodySmall, color = InkColors.InkMuted)
                            if (!on) Text(tr(lang, "需 ${f.cost}石 + $matName×${f.matQty}", "${f.cost} + $matName×${f.matQty}"), style = MaterialTheme.typography.labelSmall, color = InkColors.BronzeDark)
                        }
                        InkActionButton(if (on) tr(lang, "关闭", "Off") else tr(lang, "启阵", "On"), { vm.toggleFormation(f) }, primary = !on, tint = InkColors.Plum)
                    }
                }
            }
        }
    }
}

@Composable
fun SectShopModal(ui: GameUiState, vm: GameViewModel) {
    val s = ui.game
    val lang = ui.lang
    InkModalShell(tr(lang, "宗门宝库 (贡献:${s.sectContribute})", "Sect Vault (${s.sectContribute})"), onDismiss = { vm.closeModal() }) {
        LazyColumn(modifier = Modifier.weight(1f, fill = false), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            items(GameData.SECT_SHOP_ITEMS) { entry ->
                val ok = s.sectRank >= entry.minRank && s.sectContribute >= entry.cost
                InkCard(contentPadding = PaddingValues(10.dp)) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text("${entry.name} ×${entry.quantity}", style = MaterialTheme.typography.titleSmall, color = InkColors.Ink)
                            Text(tr(lang, "需 ${I18n.sectRankLabel(lang, entry.minRank)} · ${entry.cost} 贡献", "Rank ${entry.minRank} · ${entry.cost} Contrib"), style = MaterialTheme.typography.labelSmall, color = InkColors.InkMuted)
                        }
                        InkActionButton(tr(lang, "兑换", "Redeem"), { vm.buySectShopItem(entry) }, enabled = ok, primary = true, tint = InkColors.Bronze)
                    }
                }
            }
        }
    }
}

@Composable
fun OfflineGainsModal(ui: GameUiState, vm: GameViewModel) {
    val g = ui.offlineGains ?: return
    val lang = ui.lang
    val mins = (g.cappedMs / 60_000L).coerceAtLeast(1L)
    InkModalShell(tr(lang, "闭关归来收益", "Offline Meditation Gains"), onDismiss = { vm.closeModal() }) {
        Text(tr(lang, "离线闭关约 $mins 分钟（上限 12 小时），道行精进如下：", "Away for ~$mins min (12h cap). Gained:"), style = MaterialTheme.typography.bodyMedium, color = InkColors.InkMuted)
        Spacer(Modifier.height(12.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
            StatMiniChip(tr(lang, "修为", "Cult"), "+${g.cult}", InkColors.JadeText, Modifier.weight(1f))
            StatMiniChip(tr(lang, "灵石", "Stones"), "+${g.stones}", InkColors.BronzeDark, Modifier.weight(1f))
            StatMiniChip(tr(lang, "灵草", "Herbs"), "+${g.herbs}", InkColors.SealText, Modifier.weight(1f))
        }
        Spacer(Modifier.height(14.dp))
        InkActionButton(tr(lang, "收下并继续", "Continue"), { vm.closeModal() }, primary = true, tint = InkColors.Jade, modifier = Modifier.fillMaxWidth())
    }
}

@Composable
fun BackupModal(ui: GameUiState, vm: GameViewModel) {
    val lang = ui.lang
    val ctx = LocalContext.current
    var exported by remember { mutableStateOf("") }
    var importText by remember { mutableStateOf("") }
    var status by remember { mutableStateOf<String?>(null) }

    InkModalShell(tr(lang, "存档备份与恢复", "Save Backup & Restore"), onDismiss = { vm.closeModal() }) {
        InkActionButton(
            text = tr(lang, "生成并复制存档码", "Export & Copy Save Code"),
            onClick = {
                val code = vm.exportSaveCode()
                exported = code
                val cm = ctx.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
                cm.setPrimaryClip(ClipData.newPlainText("xiuxian_save", code))
                status = tr(lang, "已复制到剪贴板！", "Copied to clipboard!")
            },
            primary = true,
            tint = InkColors.Jade,
            icon = Icons.Rounded.ContentCopy,
            modifier = Modifier.fillMaxWidth()
        )
        if (exported.isNotEmpty()) {
            Spacer(Modifier.height(6.dp))
            OutlinedTextField(value = exported, onValueChange = {}, readOnly = true, maxLines = 3, modifier = Modifier.fillMaxWidth(), label = { Text(tr(lang, "导出码", "Exported Code")) })
        }
        Spacer(Modifier.height(12.dp))
        OutlinedTextField(value = importText, onValueChange = { importText = it }, maxLines = 3, modifier = Modifier.fillMaxWidth(), label = { Text(tr(lang, "粘贴存档码导入", "Paste Save Code")) })
        Spacer(Modifier.height(8.dp))
        InkActionButton(
            text = tr(lang, "导入存档", "Import Save"),
            onClick = {
                status = if (vm.importSaveCode(importText)) tr(lang, "导入成功！", "Imported!") else tr(lang, "存档码无效。", "Invalid save code.")
            },
            enabled = importText.isNotBlank(),
            tint = InkColors.Seal,
            modifier = Modifier.fillMaxWidth()
        )
        status?.let {
            Spacer(Modifier.height(8.dp))
            Text(it, style = MaterialTheme.typography.bodySmall, color = InkColors.JadeDark)
        }
    }
}

@Composable
fun ResetConfirmModal(ui: GameUiState, vm: GameViewModel) {
    val lang = ui.lang
    InkModalShell(tr(lang, "重置仙途存档", "Reset All Progress"), onDismiss = { vm.closeModal() }) {
        Text(tr(lang, "此操作将永久清除当前修为、背包、灵宠与功德记录，重新踏入凡尘。确定继续？", "This permanently clears all progress and starts over. Continue?"), style = MaterialTheme.typography.bodyMedium, color = InkColors.SealText)
        Spacer(Modifier.height(14.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
            InkActionButton(tr(lang, "取消", "Cancel"), { vm.closeModal() }, tint = InkColors.InkMuted, modifier = Modifier.weight(1f))
            InkActionButton(tr(lang, "确定重置", "Reset"), { vm.resetAllProgress() }, primary = true, tint = InkColors.Seal, modifier = Modifier.weight(1f))
        }
    }
}
