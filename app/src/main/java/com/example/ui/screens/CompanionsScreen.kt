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
fun CompanionsScreen(ui: GameUiState, vm: GameViewModel, modifier: Modifier = Modifier) {
    val s = ui.game
    val lang = ui.lang
    var subTab by remember { mutableIntStateOf(0) }
    var giftTargetId by remember { mutableStateOf<String?>(null) }

    LazyColumn(
        modifier = modifier.fillMaxSize(),
        contentPadding = PaddingValues(14.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            RealmBanner(
                imageRes = R.drawable.ink_misty_peaks,
                title = tr(lang, "仙友灵宠", "Companions & Pets"),
                subtitle = tr(
                    lang,
                    "同行仙友：${s.relations.find { it.id == s.activeCompanion }?.name ?: "无"} · 灵宠：${s.pets.size} 只",
                    "Companion: ${s.relations.find { it.id == s.activeCompanion }?.name ?: "None"} · Pets: ${s.pets.size}"
                ),
                sealChar = "缘"
            )
        }

        item {
            SubTabRow(
                labels = listOf(tr(lang, "仙友", "Companions"), tr(lang, "灵宠", "Pets"), tr(lang, "远征", "Expeditions")),
                selectedIndex = subTab,
                onSelect = { subTab = it },
                testTagPrefix = "comp_subtab"
            )
        }

        when (subTab) {
            0 -> items(s.relations) { rel ->
                val tier = CompanionSystem.getBondTier(rel.favor)
                val accompanying = s.activeCompanion == rel.id
                val cd = s.dualCultCd[rel.id] ?: 0
                val passiveText = when (rel.id) {
                    "feiyu" -> tr(lang, "同行加成：攻击 +3% · 防御 +5%", "Paired: ATK +3% · DEF +5%")
                    "yaoyi" -> tr(lang, "同行加成：丹药回复 +15%", "Paired: Pill Heal/SP +15%")
                    "hanli" -> tr(lang, "同行加成：气运 +3", "Paired: Luck +3")
                    "ziling" -> tr(lang, "同行加成：坊市九折", "Paired: Shop -10%")
                    else -> null
                }
                InkCard(borderColor = if (accompanying) InkColors.Seal else InkColors.Border) {
                    Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        VermilionSeal(rel.avatar, size = 38.dp, color = if (accompanying) InkColors.Seal else InkColors.Jade)
                        Column(modifier = Modifier.weight(1f)) {
                            Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                                Text(rel.name, style = MaterialTheme.typography.titleMedium, color = InkColors.Ink)
                                InkBadge(tr(lang, tier.labelZh, tier.labelEn), InkColors.SealTint, InkColors.SealText)
                            }
                            Text(rel.desc, style = MaterialTheme.typography.bodySmall, color = InkColors.InkMuted)
                            if (passiveText != null) {
                                Spacer(Modifier.height(3.dp))
                                InkBadge(
                                    passiveText,
                                    if (accompanying) InkColors.JadeSoftBg else InkColors.CardSoft,
                                    if (accompanying) InkColors.JadeDark else InkColors.InkMuted,
                                    if (accompanying) InkColors.Jade.copy(0.45f) else InkColors.BorderSoft
                                )
                            }
                            Spacer(Modifier.height(4.dp))
                            InkProgressBar(rel.favor / 100f, InkColors.Seal, height = 6.dp)
                            Text(tr(lang, "好感 ${rel.favor}/100 · 双修倍率 ×${tier.cultMult}", "Favor ${rel.favor}/100 · ×${tier.cultMult}"), style = MaterialTheme.typography.labelSmall, color = InkColors.InkFaint)
                        }
                    }
                    Spacer(Modifier.height(10.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.fillMaxWidth()) {
                        InkActionButton(tr(lang, "论道", "Chat"), { vm.chatCompanion(rel.id) }, tint = InkColors.Teal, modifier = Modifier.weight(1f))
                        InkActionButton(tr(lang, "赠礼", "Gift"), { giftTargetId = if (giftTargetId == rel.id) null else rel.id }, tint = InkColors.Bronze, modifier = Modifier.weight(1f))
                        InkActionButton(if (accompanying) tr(lang, "同行中", "Active") else tr(lang, "结伴", "Pair"), { vm.toggleCompanion(rel.id) }, primary = accompanying, tint = InkColors.Jade, modifier = Modifier.weight(1f))
                    }
                    Spacer(Modifier.height(6.dp))
                    InkActionButton(
                        text = if (cd > 0) tr(lang, "双修冷却 ($cd)", "Dual Cult (CD $cd)") else tr(lang, "双修共参 (需好感25 / 15体)", "Dual Cultivate (Favor 25)"),
                        onClick = { vm.dualCultivate(rel.id) },
                        enabled = cd == 0 && rel.favor >= CompanionSystem.DUAL_CULT_MIN_FAVOR && s.exploreEnergy >= CompanionSystem.DUAL_CULT_ENERGY_COST,
                        primary = cd == 0 && rel.favor >= CompanionSystem.DUAL_CULT_MIN_FAVOR,
                        tint = InkColors.Plum,
                        modifier = Modifier.fillMaxWidth()
                    )
                    if (giftTargetId == rel.id) {
                        Spacer(Modifier.height(8.dp))
                        HorizontalDivider(color = InkColors.BorderSoft)
                        Spacer(Modifier.height(6.dp))
                        val avail = CompanionSystem.GIFTS
                            .filter { g -> g.stoneCost != null || (s.inv.find { it.id == g.id }?.qty ?: 0) > 0 }
                            .sortedByDescending { rel.id in it.likedBy }
                        if (avail.isEmpty()) {
                            Text(tr(lang, "暂无可赠送物品", "No gifts available"), style = MaterialTheme.typography.bodySmall, color = InkColors.InkFaint)
                        } else {
                            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                avail.forEach { g ->
                                    val liked = rel.id in g.likedBy
                                    val qty = s.inv.find { it.id == g.id }?.qty
                                    val qtySuffix = if (g.stoneCost == null && qty != null) " ×$qty" else ""
                                    val favGain = if (liked) g.likedFavor else g.baseFavor
                                    InkActionButton(
                                        text = tr(lang, "${g.labelZh}$qtySuffix (+$favGain${if (liked) " ★偏好" else ""})", "${g.labelEn}$qtySuffix (+$favGain${if (liked) " ★" else ""})"),
                                        onClick = { vm.giftCompanion(rel.id, g.id) },
                                        tint = if (liked) InkColors.Seal else InkColors.Bronze,
                                        modifier = Modifier.fillMaxWidth()
                                    )
                                }
                            }
                        }
                    }
                }
            }
            1 -> {
                if (s.pets.isNotEmpty()) {
                    item { SectionHeading(tr(lang, "已契约灵宠", "My Spirit Pets")) }
                    items(s.pets) { pe ->
                        val meta = StatsCalc.resolvePetMeta(pe.id)
                        val active = s.activePet == pe.id
                        val evo = GameData.PET_EVOLUTIONS.find { it.id == pe.id }
                        InkCard(borderColor = if (active) InkColors.Jade else InkColors.Border) {
                            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.CenterVertically) {
                                VermilionSeal(meta?.icon ?: "兽", size = 38.dp, color = if (active) InkColors.Jade else InkColors.Bronze)
                                Column(modifier = Modifier.weight(1f)) {
                                    Text("${meta?.name ?: pe.id} · Lv.${pe.lv}", style = MaterialTheme.typography.titleSmall, color = InkColors.Ink)
                                    Text(meta?.desc ?: "", style = MaterialTheme.typography.bodySmall, color = InkColors.JadeText)
                                    InkProgressBar(pe.exp.toFloat() / (pe.lv * 60).coerceAtLeast(1), InkColors.Jade, height = 6.dp)
                                }
                            }
                            Spacer(Modifier.height(8.dp))
                            Row(horizontalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.fillMaxWidth()) {
                                InkActionButton(if (active) tr(lang, "出战中", "Active") else tr(lang, "出战", "Equip"), { vm.togglePetActive(pe.id) }, primary = active, tint = InkColors.Jade, modifier = Modifier.weight(1f))
                                InkActionButton(tr(lang, "喂养", "Feed"), { vm.feedPet(pe.id) }, tint = InkColors.Bronze, modifier = Modifier.weight(1f))
                                if (evo != null) {
                                    InkActionButton(tr(lang, "进阶 (${evo.cost})", "Evolve"), { vm.evolvePet(pe.id) }, enabled = pe.lv >= evo.reqLv && s.stones >= evo.cost, tint = InkColors.Seal, modifier = Modifier.weight(1f))
                                }
                            }
                        }
                    }
                }
                item { SectionHeading(tr(lang, "灵兽契约坊", "Adopt Spirit Pets")) }
                items(GameData.PET_TYPES) { pt ->
                    val owned = s.pets.any { it.id == pt.id }
                    InkCard(contentPadding = PaddingValues(12.dp)) {
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                            Row(modifier = Modifier.weight(1f), horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.CenterVertically) {
                                VermilionSeal(pt.icon, size = 34.dp, color = InkColors.Bronze)
                                Column {
                                    Text(pt.name, style = MaterialTheme.typography.titleSmall, color = InkColors.Ink)
                                    Text(pt.desc, style = MaterialTheme.typography.bodySmall, color = InkColors.InkMuted)
                                }
                            }
                            if (owned) InkBadge(tr(lang, "已有", "Owned"), InkColors.JadeSoftBg, InkColors.JadeDark)
                            else InkActionButton(tr(lang, "${pt.price}石", "${pt.price}"), { vm.buyPet(pt) }, enabled = s.stones >= pt.price, primary = true, tint = InkColors.Bronze)
                        }
                    }
                }
            }
            2 -> {
                if (s.pets.isEmpty()) {
                    item { InkCard { Text(tr(lang, "请先在【灵宠】页契约一只灵宠方可派遣远征。", "Adopt a pet first to dispatch expeditions."), color = InkColors.InkMuted) } }
                } else {
                    items(s.petExpeditions) { ex ->
                        val route = ExpeditionData.ROUTES.find { it.id == ex.routeId } ?: return@items
                        val remMs = (ex.endTime - ui.nowMs).coerceAtLeast(0L)
                        val done = remMs <= 0L
                        val petName = StatsCalc.resolvePetMeta(ex.petId)?.name ?: ex.petId
                        InkCard(borderColor = if (done) InkColors.Bronze else InkColors.Teal) {
                            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                Column(modifier = Modifier.weight(1f)) {
                                    Text("$petName → ${tr(lang, route.nameZh, route.nameEn)}", style = MaterialTheme.typography.titleSmall, color = InkColors.Ink)
                                    Text(
                                        if (done) tr(lang, "已归来，待领取丰厚奖励！", "Returned! Claim rewards!")
                                        else tr(lang, "剩余时间：${formatMs(remMs)}", "Remaining: ${formatMs(remMs)}"),
                                        style = MaterialTheme.typography.bodySmall,
                                        color = if (done) InkColors.BronzeDark else InkColors.Teal
                                    )
                                }
                                InkActionButton(tr(lang, "领取", "Claim"), { vm.claimExpedition(ex.petId) }, enabled = done, primary = done, tint = InkColors.Bronze)
                            }
                        }
                    }
                    val idlePet = s.pets.firstOrNull { pe -> s.petExpeditions.none { it.petId == pe.id } }
                    item { SectionHeading(tr(lang, "远征路线", "Expedition Routes")) }
                    items(ExpeditionData.ROUTES) { route ->
                        InkCard(contentPadding = PaddingValues(12.dp)) {
                            Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(tr(lang, route.nameZh, route.nameEn), style = MaterialTheme.typography.titleSmall, color = InkColors.Ink)
                                    Text(tr(lang, route.descZh, route.descEn), style = MaterialTheme.typography.bodySmall, color = InkColors.InkMuted)
                                    Text(tr(lang, "需 Lv.${route.minLv} · ${route.durationMs / 60000}分 · ${route.stonesMin}-${route.stonesMax}石", "Lv.${route.minLv} · ${route.durationMs / 60000}m"), style = MaterialTheme.typography.labelSmall, color = InkColors.BronzeDark)
                                }
                                Spacer(Modifier.width(8.dp))
                                InkActionButton(
                                    text = tr(lang, "派遣", "Send"),
                                    onClick = { idlePet?.let { vm.startExpedition(it.id, route) } },
                                    enabled = idlePet != null && idlePet.lv >= route.minLv,
                                    primary = true,
                                    tint = InkColors.Teal
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}

private fun formatMs(ms: Long): String {
    val totalSec = (ms / 1000L).coerceAtLeast(0L)
    val h = totalSec / 3600
    val m = (totalSec % 3600) / 60
    val sec = totalSec % 60
    return if (h > 0) "%d:%02d:%02d".format(h, m, sec) else "%02d:%02d".format(m, sec)
}
