package com.example

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.MenuBook
import androidx.compose.material.icons.automirrored.rounded.VolumeOff
import androidx.compose.material.icons.automirrored.rounded.VolumeUp
import androidx.compose.material.icons.rounded.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import com.example.game.*
import com.example.ui.*
import com.example.ui.components.*
import com.example.ui.modals.*
import com.example.ui.screens.*
import com.example.ui.theme.InkColors
import com.example.ui.theme.SerifDisplayFamily
import com.example.ui.theme.XiuxianTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            val vm: GameViewModel = viewModel()
            val ui by vm.ui.collectAsStateWithLifecycle()
            XiuxianTheme(darkMode = ui.isDarkMode) {
                XiuxianApp(vm = vm, ui = ui)
            }
        }
    }
}

private data class TabMeta(val tab: MainTab, val zh: String, val en: String, val icon: ImageVector)

private val ALL_TABS = listOf(
    TabMeta(MainTab.CULTIVATE, "修炼", "Cultivate", Icons.Rounded.SelfImprovement),
    TabMeta(MainTab.ADVENTURE, "历练", "Realm", Icons.Rounded.Explore),
    TabMeta(MainTab.CRAFTS, "百艺", "Crafts", Icons.Rounded.Construction),
    TabMeta(MainTab.SECT, "宗门", "Sect", Icons.Rounded.AccountBalance),
    TabMeta(MainTab.DAO, "大道", "Dao", Icons.Rounded.AutoAwesome)
)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun XiuxianApp(vm: GameViewModel, ui: GameUiState) {
    val lang = ui.lang
    val s = ui.game
    var showLogSheet by remember { mutableStateOf(false) }
    var showSettingsMenu by remember { mutableStateOf(false) }

    val nextRealm = GameData.REALMS.getOrNull(s.realm + 1)
    val canBreakthrough = nextRealm != null && s.cult >= nextRealm.cult
    val decreeKey = "${s.year}_${s.season}"
    val hasClaimableDecree = SectSystems.getSeasonalDecrees(s.year, s.season).any { d ->
        val prog = if (s.decreeSeasonKey == decreeKey) (s.decreeProgress[d.metric] ?: 0) else 0
        val claimed = s.decreeSeasonKey == decreeKey && d.id in s.decreeClaimed
        prog >= d.target && !claimed
    }
    val hasClaimableExpedition = s.petExpeditions.any { ex -> ui.nowMs >= ex.endTime }
    val hasClaimableAch = GameData.ACHIEVEMENTS.any { vm.isAchDone(it.id) && it.id !in s.claimedAchievements }

    val tabBadges = buildSet {
        if (canBreakthrough) add(MainTab.CULTIVATE)
        if (ui.activeBattle != null) add(MainTab.ADVENTURE)
        if (hasClaimableDecree || hasClaimableExpedition) add(MainTab.SECT)
        if (hasClaimableAch) add(MainTab.DAO)
    }

    if (ui.showTitle) {
        TitleScreen(
            ui = ui,
            onStart = { vm.startGame() },
            onToggleLang = { vm.toggleLang() },
            onToggleMute = { vm.toggleMute() },
            onToggleTheme = { vm.toggleDarkMode() }
        )
        return
    }

    BoxWithConstraints(
        modifier = Modifier
            .fillMaxSize()
            .background(InkColors.ParchmentBg)
    ) {
        val isWide = maxWidth >= 680.dp

        Scaffold(
            modifier = Modifier.fillMaxSize(),
            containerColor = InkColors.ParchmentBg,
            contentWindowInsets = WindowInsets(0, 0, 0, 0),
            topBar = {
                TopStatusHeader(
                    ui = ui,
                    vm = vm,
                    showSettingsMenu = showSettingsMenu,
                    onToggleSettings = { showSettingsMenu = it },
                    onOpenLog = { showLogSheet = true }
                )
            },
            bottomBar = {
                if (!isWide) {
                    BottomTabBar(
                        activeTab = ui.activeTab,
                        lang = lang,
                        badgeTabs = tabBadges,
                        onSelect = { vm.selectTab(it) }
                    )
                }
            }
        ) { innerPadding ->
            Row(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(innerPadding)
            ) {
                if (isWide) {
                    Surface(
                        color = InkColors.ParchmentSlate,
                        border = BorderStroke(1.dp, InkColors.BorderSoft),
                        modifier = Modifier.fillMaxHeight()
                    ) {
                        Column(
                            modifier = Modifier
                                .width(86.dp)
                                .navigationBarsPadding()
                                .displayCutoutPadding()
                                .padding(vertical = 8.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(4.dp)
                        ) {
                            ALL_TABS.forEach { tm ->
                                val active = ui.activeTab == tm.tab
                                val hasDot = tm.tab in tabBadges
                                NavigationRailItem(
                                    selected = active,
                                    onClick = { vm.selectTab(tm.tab) },
                                    icon = {
                                        Box {
                                            Icon(tm.icon, contentDescription = tr(lang, tm.zh, tm.en))
                                            if (hasDot) {
                                                Box(
                                                    modifier = Modifier
                                                        .align(Alignment.TopEnd)
                                                        .size(7.dp)
                                                        .clip(CircleShape)
                                                        .background(InkColors.Seal)
                                                )
                                            }
                                        }
                                    },
                                    label = { Text(tr(lang, tm.zh, tm.en), maxLines = 1, style = MaterialTheme.typography.labelSmall) },
                                    colors = NavigationRailItemDefaults.colors(
                                        selectedIconColor = InkColors.SealText,
                                        selectedTextColor = InkColors.SealText,
                                        indicatorColor = InkColors.SealTint,
                                        unselectedIconColor = InkColors.InkMuted,
                                        unselectedTextColor = InkColors.InkMuted
                                    )
                                )
                            }
                        }
                    }
                }

                Box(modifier = Modifier.weight(1f).fillMaxHeight()) {
                    val contentMod = Modifier
                        .fillMaxSize()
                        .widthIn(max = 720.dp)
                        .align(Alignment.TopCenter)

                    when (ui.activeTab) {
                        MainTab.CULTIVATE -> CultivateScreen(ui, vm, contentMod)
                        MainTab.ADVENTURE -> AdventureScreen(ui, vm, contentMod)
                        MainTab.CRAFTS -> Column(modifier = contentMod) {
                            SubTabRow(
                                labels = listOf(tr(lang, "炼丹", "Alchemy"), tr(lang, "炼器", "Forge")),
                                selectedIndex = ui.craftsSubTab,
                                onSelect = { vm.setCraftsSubTab(it) },
                                modifier = Modifier.padding(horizontal = 14.dp, vertical = 8.dp),
                                testTagPrefix = "crafts_hub_tab"
                            )
                            Box(modifier = Modifier.weight(1f)) {
                                if (ui.craftsSubTab == 0) AlchemyScreen(ui, vm, Modifier.fillMaxSize())
                                else ArtifactsScreen(ui, vm, Modifier.fillMaxSize())
                            }
                        }
                        MainTab.SECT -> Column(modifier = contentMod) {
                            val sectDots = buildSet {
                                if (hasClaimableDecree) add(0)
                                if (hasClaimableExpedition) add(1)
                            }
                            SubTabRow(
                                labels = listOf(tr(lang, "宗门", "Sect"), tr(lang, "仙友", "Bonds")),
                                selectedIndex = ui.sectSubTab,
                                onSelect = { vm.setSectSubTab(it) },
                                badgeDots = sectDots,
                                modifier = Modifier.padding(horizontal = 14.dp, vertical = 8.dp),
                                testTagPrefix = "sect_hub_tab"
                            )
                            Box(modifier = Modifier.weight(1f)) {
                                if (ui.sectSubTab == 0) SectScreen(ui, vm, Modifier.fillMaxSize())
                                else CompanionsScreen(ui, vm, Modifier.fillMaxSize())
                            }
                        }
                        MainTab.DAO -> Column(modifier = contentMod) {
                            val daoDots = if (hasClaimableAch) setOf(1) else emptySet()
                            SubTabRow(
                                labels = listOf(tr(lang, "大道", "Dao"), tr(lang, "成就", "Feats")),
                                selectedIndex = ui.daoSubTab,
                                onSelect = { vm.setDaoSubTab(it) },
                                badgeDots = daoDots,
                                modifier = Modifier.padding(horizontal = 14.dp, vertical = 8.dp),
                                testTagPrefix = "dao_hub_tab"
                            )
                            Box(modifier = Modifier.weight(1f)) {
                                if (ui.daoSubTab == 0) DaoScreen(ui, vm, Modifier.fillMaxSize())
                                else AchievementsScreen(ui, vm, Modifier.fillMaxSize())
                            }
                        }
                    }

                    FloatPopupOverlay(floats = ui.floats, modifier = Modifier.align(Alignment.TopCenter))
                }
            }
        }
    }

    // Active Modal Router
    when (ui.activeModal) {
        ActiveModal.INVENTORY -> InventoryModal(ui, vm)
        ActiveModal.SHOP -> ShopModal(ui, vm)
        ActiveModal.CAVE -> CaveModal(ui, vm)
        ActiveModal.FORMATIONS -> FormationsModal(ui, vm)
        ActiveModal.SECT_SHOP -> SectShopModal(ui, vm)
        ActiveModal.OFFLINE -> OfflineGainsModal(ui, vm)
        ActiveModal.BACKUP -> BackupModal(ui, vm)
        ActiveModal.RESET_CONFIRM -> ResetConfirmModal(ui, vm)
        ActiveModal.BREAKTHROUGH -> BreakthroughModal(ui, vm)
        ActiveModal.TRIBULATION -> TribulationModal(ui, vm)
        ActiveModal.TOURNAMENT -> TournamentBracketModal(ui, vm)
        ActiveModal.ENCOUNTER -> EncounterModal(ui, vm)
        ActiveModal.ROOT_DETAIL -> RootDetailModal(ui, vm)
        ActiveModal.REINCARNATION -> ReincarnationModal(ui, vm)
        ActiveModal.NONE -> Unit
    }

    // Collapsible Event Log Sheet
    if (showLogSheet) {
        val listState = rememberLazyListState()
        LaunchedEffect(ui.logs.size) {
            if (ui.logs.isNotEmpty()) listState.animateScrollToItem(ui.logs.lastIndex)
        }
        ModalBottomSheet(
            onDismissRequest = { showLogSheet = false },
            containerColor = InkColors.ParchmentBg,
            contentColor = InkColors.Ink
        ) {
            Column(modifier = Modifier.fillMaxWidth().heightIn(max = 420.dp).padding(horizontal = 16.dp).padding(bottom = 20.dp)) {
                Text(
                    tr(lang, "仙途日志 · 第 ${s.year} 年${I18n.seasonLabel(lang, s.season)}", "Chronicle Log · Y${s.year} ${I18n.seasonLabel(lang, s.season)}"),
                    style = MaterialTheme.typography.titleMedium.copy(fontFamily = SerifDisplayFamily, fontWeight = FontWeight.Bold),
                    color = InkColors.SealText
                )
                HorizontalDivider(color = InkColors.BorderSoft, modifier = Modifier.padding(vertical = 8.dp))
                LazyColumn(state = listState, modifier = Modifier.fillMaxWidth()) {
                    items(ui.logs, key = { it.id }) { entry ->
                        LogRow(entry)
                    }
                }
            }
        }
    }
}

@Composable
private fun TopStatusHeader(
    ui: GameUiState,
    vm: GameViewModel,
    showSettingsMenu: Boolean,
    onToggleSettings: (Boolean) -> Unit,
    onOpenLog: () -> Unit
) {
    val s = ui.game
    val lang = ui.lang
    val realm = GameData.REALMS.getOrElse(s.realm) { GameData.REALMS.first() }
    val rootMeta = RootsData.getRootMeta(s.spiritualRoot)
    val maxHp = StatsCalc.calcMaxHp(s)
    val maxSp = StatsCalc.calcMaxSp(s)

    Surface(
        color = InkColors.ParchmentSlate,
        border = BorderStroke(1.dp, InkColors.BorderSoft),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .statusBarsPadding()
                .padding(horizontal = 10.dp, vertical = 6.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Row(
                    modifier = Modifier.weight(1f),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    Box(
                        modifier = Modifier
                            .minimumInteractiveComponentSize()
                            .size(48.dp)
                            .clip(RoundedCornerShape(10.dp))
                            .testTag("header_root_seal_btn")
                            .clickable { vm.openModal(ActiveModal.ROOT_DETAIL) },
                        contentAlignment = Alignment.Center
                    ) {
                        VermilionSeal(rootMeta.sealChar, size = 32.dp, color = InkColors.Seal)
                    }
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = I18n.realmLabel(lang, s.realm, realm.name),
                            style = MaterialTheme.typography.titleSmall.copy(fontFamily = SerifDisplayFamily, fontWeight = FontWeight.Bold),
                            color = InkColors.Ink,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                        Text(
                            text = tr(lang, "第${s.year}年·${I18n.seasonLabel(lang, s.season)} · 灵石 ${s.stones}", "Y${s.year}·${I18n.seasonLabel(lang, s.season)} · ${s.stones} Stones"),
                            style = MaterialTheme.typography.labelSmall,
                            color = InkColors.BronzeDark,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                    }
                }
                Row(verticalAlignment = Alignment.CenterVertically) {
                    IconButton(onClick = { vm.openModal(ActiveModal.INVENTORY) }, modifier = Modifier.testTag("top_bag_btn")) {
                        Icon(Icons.Rounded.Inventory2, contentDescription = tr(lang, "背包", "Bag"), tint = InkColors.InkStrong)
                    }
                    IconButton(onClick = { vm.openModal(ActiveModal.SHOP) }, modifier = Modifier.testTag("top_shop_btn")) {
                        Icon(Icons.Rounded.Storefront, contentDescription = tr(lang, "坊市", "Shop"), tint = InkColors.BronzeDark)
                    }
                    IconButton(onClick = onOpenLog, modifier = Modifier.testTag("top_log_btn")) {
                        Icon(Icons.AutoMirrored.Rounded.MenuBook, contentDescription = tr(lang, "日志", "Log"), tint = InkColors.Teal)
                    }
                    Box {
                        IconButton(onClick = { onToggleSettings(true) }, modifier = Modifier.testTag("top_settings_btn")) {
                            Icon(Icons.Rounded.Settings, contentDescription = tr(lang, "设置", "Settings"), tint = InkColors.InkMuted)
                        }
                        DropdownMenu(expanded = showSettingsMenu, onDismissRequest = { onToggleSettings(false) }, containerColor = InkColors.CardBg) {
                            DropdownMenuItem(
                                text = { Text(if (ui.isDarkMode) tr(lang, "宣纸昼境", "Day Paper Theme") else tr(lang, "玄墨夜境", "Night Ink Theme")) },
                                leadingIcon = { Icon(if (ui.isDarkMode) Icons.Rounded.LightMode else Icons.Rounded.DarkMode, contentDescription = null) },
                                onClick = { vm.toggleDarkMode(); onToggleSettings(false) }
                            )
                            DropdownMenuItem(
                                text = { Text(if (lang == Lang.ZH) "English" else "中文") },
                                leadingIcon = { Icon(Icons.Rounded.Language, contentDescription = null) },
                                onClick = { vm.toggleLang(); onToggleSettings(false) }
                            )
                            DropdownMenuItem(
                                text = { Text(if (ui.isMuted) tr(lang, "开启音效", "Unmute") else tr(lang, "静音", "Mute")) },
                                leadingIcon = { Icon(if (ui.isMuted) Icons.AutoMirrored.Rounded.VolumeUp else Icons.AutoMirrored.Rounded.VolumeOff, contentDescription = null) },
                                onClick = { vm.toggleMute(); onToggleSettings(false) }
                            )
                            DropdownMenuItem(
                                text = { Text(if (ui.isHapticsEnabled) tr(lang, "震动反馈：开", "Haptics: ON") else tr(lang, "震动反馈：关", "Haptics: OFF")) },
                                leadingIcon = { Icon(Icons.Rounded.Vibration, contentDescription = null) },
                                onClick = { vm.toggleHaptics(); onToggleSettings(false) }
                            )
                            DropdownMenuItem(
                                text = { Text(if (ui.ambientEnabled) tr(lang, "关闭古琴背景音", "Ambient OFF") else tr(lang, "古琴背景音", "Ambient ON")) },
                                leadingIcon = { Icon(Icons.Rounded.MusicNote, contentDescription = null) },
                                onClick = { vm.toggleAmbient(); onToggleSettings(false) }
                            )
                            DropdownMenuItem(
                                text = { Text(tr(lang, "轮回功德殿", "Reincarnation")) },
                                leadingIcon = { Icon(Icons.Rounded.Autorenew, contentDescription = null) },
                                onClick = { onToggleSettings(false); vm.openModal(ActiveModal.REINCARNATION) }
                            )
                            DropdownMenuItem(
                                text = { Text(tr(lang, "存档备份导入", "Backup / Import")) },
                                leadingIcon = { Icon(Icons.Rounded.Save, contentDescription = null) },
                                onClick = { onToggleSettings(false); vm.openModal(ActiveModal.BACKUP) }
                            )
                            DropdownMenuItem(
                                text = { Text(tr(lang, "重置存档", "Reset Save"), color = InkColors.Seal) },
                                leadingIcon = { Icon(Icons.Rounded.DeleteForever, contentDescription = null, tint = InkColors.Seal) },
                                onClick = { onToggleSettings(false); vm.openModal(ActiveModal.RESET_CONFIRM) }
                            )
                        }
                    }
                }
            }
            Spacer(Modifier.height(4.dp))
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                StatMiniChip("HP", "${s.hp}/$maxHp", InkColors.JadeText, Modifier.weight(1f))
                StatMiniChip("SP", "${s.sp}/$maxSp", InkColors.Sky, Modifier.weight(1f))
                StatMiniChip(tr(lang, "体力", "ENG"), "${s.exploreEnergy}/${s.maxExploreEnergy}", InkColors.SealText, Modifier.weight(1f))
                StatMiniChip(tr(lang, "修为", "CULT"), "${s.cult}", InkColors.Plum, Modifier.weight(1f))
            }
        }
    }
}

@Composable
private fun BottomTabBar(
    activeTab: MainTab,
    lang: Lang,
    badgeTabs: Set<MainTab>,
    onSelect: (MainTab) -> Unit
) {
    Surface(
        color = InkColors.ParchmentSlate,
        border = BorderStroke(1.dp, InkColors.BorderSoft),
        shadowElevation = 2.dp,
        modifier = Modifier.fillMaxWidth()
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .navigationBarsPadding()
                .padding(horizontal = 6.dp, vertical = 5.dp),
            horizontalArrangement = Arrangement.spacedBy(4.dp)
        ) {
            ALL_TABS.forEach { tm ->
                val active = activeTab == tm.tab
                val hasDot = tm.tab in badgeTabs
                Column(
                    modifier = Modifier
                        .weight(1f)
                        .heightIn(min = 54.dp)
                        .clip(RoundedCornerShape(10.dp))
                        .background(if (active) InkColors.CardBg else InkColors.ParchmentSlate)
                        .testTag("nav_tab_${tm.tab.name.lowercase()}")
                        .clickable { onSelect(tm.tab) }
                        .padding(horizontal = 4.dp, vertical = 5.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.Center
                ) {
                    Box(
                        modifier = Modifier
                            .width(20.dp)
                            .height(2.5.dp)
                            .clip(RoundedCornerShape(2.dp))
                            .background(if (active) InkColors.Seal else InkColors.ParchmentSlate)
                    )
                    Spacer(Modifier.height(3.dp))
                    Box(contentAlignment = Alignment.Center) {
                        Icon(
                            tm.icon,
                            contentDescription = tr(lang, tm.zh, tm.en),
                            tint = if (active) InkColors.Seal else InkColors.InkMuted,
                            modifier = Modifier.size(21.dp)
                        )
                        if (hasDot) {
                            Box(
                                modifier = Modifier
                                    .align(Alignment.TopEnd)
                                    .offset(x = 5.dp, y = (-2).dp)
                                    .size(7.dp)
                                    .clip(CircleShape)
                                    .background(InkColors.Seal)
                            )
                        }
                    }
                    Spacer(Modifier.height(2.dp))
                    Text(
                        text = tr(lang, tm.zh, tm.en),
                        style = MaterialTheme.typography.labelSmall.copy(fontWeight = if (active) FontWeight.Bold else FontWeight.Medium),
                        color = if (active) InkColors.SealText else InkColors.InkMuted,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }
            }
        }
    }
}
