package com.example.ui

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.example.game.*
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import kotlin.math.floor
import kotlin.math.max
import kotlin.math.min
import kotlin.random.Random

enum class MainTab { CULTIVATE, ADVENTURE, CRAFTS, SECT, DAO }

enum class ActiveModal {
    NONE, INVENTORY, SHOP, CAVE, FORMATIONS, SECT_SHOP, TRIBULATION, BREAKTHROUGH,
    BACKUP, ROOT_DETAIL, REINCARNATION, TOURNAMENT, RESET_CONFIRM, OFFLINE, ENCOUNTER
}

data class PendingReforge(val itemId: String, val oldAffixes: List<ItemAffix>, val newAffixes: List<ItemAffix>)

data class GameUiState(
    val game: GameState = GameState(),
    val lang: Lang = Lang.ZH,
    val isMuted: Boolean = false,
    val isDarkMode: Boolean = false,
    val isHapticsEnabled: Boolean = true,
    val ambientEnabled: Boolean = false,
    val showTitle: Boolean = true,
    val activeTab: MainTab = MainTab.CULTIVATE,
    val craftsSubTab: Int = 0,
    val sectSubTab: Int = 0,
    val daoSubTab: Int = 0,
    val activeModal: ActiveModal = ActiveModal.NONE,
    val logs: List<LogEntry> = emptyList(),
    val floats: List<FloatPopup> = emptyList(),
    val activeBattle: ActiveBattle? = null,
    val autoBattle: Boolean = false,
    val autoSkill: Boolean = true,
    val autoPotion: Boolean = true,
    val realmGrid: RealmGridState? = null,
    val tribState: ActiveTribulationState? = null,
    val tournamentBracket: TournamentBracket? = null,
    val offlineGains: OfflineGainsResult? = null,
    val activeEncounter: EncounterEvent? = null,
    val encounterOutcome: EncounterOutcome? = null,
    val pendingReforge: PendingReforge? = null,
    val nowMs: Long = System.currentTimeMillis(),
    val lastMessage: String? = null,
    val pixelAction: String? = null,
    val pixelActionToken: Long = 0L,
    val cultivationStance: String = "meditate",
    val autoBattleLastPillRound: Int = -1
)

class GameViewModel(application: Application) : AndroidViewModel(application) {
    private val repo = SaveRepository(application)
    val sound = SoundEngine()
    val haptics = HapticsEngine(application)
    private var nextUid = 1L

    private val _ui = MutableStateFlow(GameUiState())
    val ui: StateFlow<GameUiState> = _ui.asStateFlow()

    val s: GameState get() = _ui.value.game
    val lang: Lang get() = _ui.value.lang

    init {
        val loaded = repo.loadState()
        val savedLang = repo.loadLang()
        val savedMuted = repo.loadMuted()
        val savedDarkMode = repo.loadDarkMode()
        val savedHaptics = repo.loadHaptics()
        val offline = if (loaded.lastActiveAt > 0L) StatsCalc.calcOfflineGains(loaded, System.currentTimeMillis() - loaded.lastActiveAt) else null
        var startState = loaded.copy(lastActiveAt = System.currentTimeMillis())
        val (syncedRecipes, _) = CraftSourceGuide.unlockMilestoneRecipes(startState.recipes, startState.alchemyLv)
        if (syncedRecipes.size != startState.recipes.size) {
            startState = startState.copy(recipes = syncedRecipes)
            repo.saveState(startState)
        }
        if (offline != null) {
            startState = startState.copy(
                cult = startState.cult + offline.cult,
                stones = startState.stones + offline.stones,
                totalStones = startState.totalStones + offline.stones,
                inv = addItemToInv(startState.inv, "herb", offline.herbs)
            )
            repo.saveState(startState)
        }
        val introLogs = listOf(
            LogEntry(uid(), "=== 九幽仙纪开端录 ===", "title"),
            LogEntry(uid(), "混沌初开，万重气海交织。你落于凡俗尘世，终踏入苍茫修真大道。", "system"),
            LogEntry(uid(), "点击【打坐纳灵】吸纳天地清气，寻找长生机缘。", "system")
        )
        _ui.value = GameUiState(
            game = startState,
            lang = savedLang,
            isMuted = savedMuted,
            isDarkMode = savedDarkMode,
            isHapticsEnabled = savedHaptics,
            logs = introLogs,
            offlineGains = offline
        )
        startTickLoop()
    }

    private fun startTickLoop() {
        viewModelScope.launch {
            while (isActive) {
                delay(1000L)
                val cur = _ui.value
                _ui.update { it.copy(nowMs = System.currentTimeMillis()) }
                if (!cur.showTitle && cur.activeModal == ActiveModal.NONE && cur.activeBattle == null) {
                    if (cur.game.realm >= 1 && cur.game.autoMeditate) {
                        val nextRealm = GameData.REALMS.getOrNull(cur.game.realm + 1)
                        if (nextRealm == null || cur.game.cult < nextRealm.cult) {
                            cmdMeditate(silent = true)
                        }
                    }
                }
                if (!cur.showTitle && cur.activeModal == ActiveModal.NONE && cur.autoBattle && cur.activeBattle != null) {
                    executeSmartAutoBattleTick()
                }
            }
        }
    }

    internal fun uid(): Long = nextUid++

    internal fun addLog(text: String, type: String = "system") {
        _ui.update { it.copy(logs = (it.logs + LogEntry(uid(), text, type)).takeLast(120)) }
    }

    internal fun addFloat(text: String, colorHex: Long = 0xFF8F6B2EL) {
        val id = uid()
        _ui.update { it.copy(floats = (it.floats + FloatPopup(id, text, colorHex)).takeLast(6)) }
        viewModelScope.launch {
            delay(1100L)
            _ui.update { st -> st.copy(floats = st.floats.filterNot { it.id == id }) }
        }
    }

    internal fun triggerPixelAction(action: String, durationMs: Long = 2600L) {
        val token = uid()
        _ui.update { it.copy(pixelAction = action, pixelActionToken = token) }
        viewModelScope.launch {
            delay(durationMs)
            _ui.update { st ->
                if (st.pixelActionToken == token) st.copy(pixelAction = null) else st
            }
        }
    }

    fun setCultivationStance(stance: String) {
        val normalized = when (stance) {
            "breathe", "circulate" -> stance
            else -> "meditate"
        }
        sound.play("click", _ui.value.isMuted)
        haptics.tick(_ui.value.isHapticsEnabled)
        _ui.update { it.copy(cultivationStance = normalized) }
        triggerPixelAction(normalized, 2600L)
    }

    internal fun commit(updater: (GameState) -> GameState) {
        _ui.update { st ->
            val next = updater(st.game)
            repo.saveState(next)
            st.copy(game = next)
        }
    }

    internal fun addItemToInv(inv: List<InvEntry>, id: String, qty: Int): List<InvEntry> {
        if (qty <= 0) return inv
        val mut = inv.toMutableList()
        val idx = mut.indexOfFirst { it.id == id }
        if (idx >= 0) mut[idx] = mut[idx].copy(qty = mut[idx].qty + qty)
        else mut.add(InvEntry(id, qty))
        return mut
    }

    internal fun removeItemFromInv(inv: List<InvEntry>, id: String, qty: Int): List<InvEntry> {
        if (qty <= 0) return inv
        return inv.mapNotNull {
            if (it.id != id) it else {
                val rem = it.qty - qty
                if (rem > 0) it.copy(qty = rem) else null
            }
        }
    }

    fun countItem(id: String): Int = s.inv.find { it.id == id }?.qty ?: 0

    internal fun bumpDecree(metric: String, amount: Int = 1) {
        commit { prev ->
            val key = SectSystems.decreeSeasonKey(prev)
            val prog = if (prev.decreeSeasonKey == key) prev.decreeProgress.toMutableMap() else mutableMapOf()
            val claimed = if (prev.decreeSeasonKey == key) prev.decreeClaimed else emptyList()
            prog[metric] = (prog[metric] ?: 0) + amount
            prev.copy(decreeSeasonKey = key, decreeProgress = prog, decreeClaimed = claimed)
        }
    }

    internal fun advanceTime(update: (GameState) -> GameState) {
        commit { prev ->
            var season = (prev.season + 1) % 4
            var year = prev.year
            if (season == 0) year++
            var next = update(prev).copy(
                season = season,
                year = year,
                turn = prev.turn + 1,
                sectCompetitionCd = max(0, prev.sectCompetitionCd - 1),
                masterTeachCd = max(0, prev.masterTeachCd - 1),
                sectStipendCd = max(0, prev.sectStipendCd - 1),
                dualCultCd = prev.dualCultCd.mapValues { max(0, it.value - 1) }.filterValues { it > 0 }
            )
            // Auto alchemy pass (aligned with manual brewPill rules)
            if (next.autoAlchemy && next.recipes.isNotEmpty()) {
                val furnace = FurnaceSystem.getTier(next.furnaceLv)
                val rate = StatsCalc.calcAlchemyRate(next)
                var inv = next.inv
                var totalAlch = next.totalAlchemy
                var exp = next.alchemyExp
                var lv = next.alchemyLv
                var mutated = next.mutatedPills
                var extreme = next.extremePills
                var autoSucceeded = 0
                for (rcp in GameData.RECIPES.filter { it.id in next.recipes }) {
                    val herbs = inv.find { it.id == "herb" }?.qty ?: 0
                    if (herbs < rcp.need) continue
                    if (Random.nextDouble() >= furnace.herbSaveChance) {
                        inv = removeItemFromInv(inv, "herb", rcp.need)
                    }
                    if (Random.nextDouble() < rate) {
                        val yieldQty = rcp.yieldQty + if (Random.nextDouble() < next.luck * 0.01) 1 else 0
                        inv = addItemToInv(inv, rcp.result, yieldQty)
                        totalAlch++
                        autoSucceeded++
                        exp += 10
                        val mut = FurnaceSystem.rollMutation(next.furnaceLv, StatsCalc.calcLuck(next), lv)
                        if (mut.mutated && mut.bonusItemId != null) {
                            mutated++
                            extreme++
                            inv = addItemToInv(inv, mut.bonusItemId, 1)
                        }
                    } else {
                        exp += 2
                    }
                }
                while (exp >= lv * 50 && lv < 10) { exp -= lv * 50; lv++ }
                val (syncedRecipes, _) = CraftSourceGuide.unlockMilestoneRecipes(next.recipes, lv)
                val dKey = SectSystems.decreeSeasonKey(next)
                val dProg = if (next.decreeSeasonKey == dKey) next.decreeProgress.toMutableMap() else mutableMapOf()
                if (autoSucceeded > 0) dProg["alchemy"] = (dProg["alchemy"] ?: 0) + autoSucceeded
                next = next.copy(
                    inv = inv,
                    totalAlchemy = totalAlch,
                    alchemyExp = exp,
                    alchemyLv = lv,
                    mutatedPills = mutated,
                    extremePills = extreme,
                    recipes = syncedRecipes,
                    decreeSeasonKey = if (autoSucceeded > 0) dKey else next.decreeSeasonKey,
                    decreeProgress = if (autoSucceeded > 0) dProg else next.decreeProgress
                )
            }
            next
        }
    }

    // Navigation & Settings
    fun startGame() {
        sound.play("chime", _ui.value.isMuted)
        _ui.update { it.copy(showTitle = false) }
        if (_ui.value.offlineGains != null) {
            _ui.update { it.copy(activeModal = ActiveModal.OFFLINE) }
        }
    }

    fun selectTab(tab: MainTab) {
        sound.play("click", _ui.value.isMuted)
        _ui.update { it.copy(activeTab = tab) }
    }

    fun setCraftsSubTab(idx: Int) {
        sound.play("click", _ui.value.isMuted)
        _ui.update { it.copy(craftsSubTab = idx.coerceIn(0, 1)) }
    }

    fun setSectSubTab(idx: Int) {
        sound.play("click", _ui.value.isMuted)
        _ui.update { it.copy(sectSubTab = idx.coerceIn(0, 1)) }
    }

    fun setDaoSubTab(idx: Int) {
        sound.play("click", _ui.value.isMuted)
        _ui.update { it.copy(daoSubTab = idx.coerceIn(0, 1)) }
    }

    fun navigateTo(tab: MainTab, subTab: Int = 0) {
        sound.play("click", _ui.value.isMuted)
        _ui.update {
            when (tab) {
                MainTab.CRAFTS -> it.copy(activeTab = tab, craftsSubTab = subTab.coerceIn(0, 1))
                MainTab.SECT -> it.copy(activeTab = tab, sectSubTab = subTab.coerceIn(0, 1))
                MainTab.DAO -> it.copy(activeTab = tab, daoSubTab = subTab.coerceIn(0, 1))
                else -> it.copy(activeTab = tab)
            }
        }
    }

    fun openModal(modal: ActiveModal) {
        sound.play("click", _ui.value.isMuted)
        _ui.update { it.copy(activeModal = modal) }
    }

    fun closeModal() {
        _ui.update {
            if (it.activeModal == ActiveModal.TRIBULATION) it
            else it.copy(activeModal = ActiveModal.NONE, offlineGains = null)
        }
    }

    fun setTournamentBracket(bracket: TournamentBracket?) {
        _ui.update { it.copy(tournamentBracket = bracket) }
    }

    fun setPendingReforge(pr: PendingReforge?) {
        _ui.update { it.copy(pendingReforge = pr) }
    }

    fun toggleMute() {
        val next = !_ui.value.isMuted
        repo.saveMuted(next)
        sound.setAmbient(_ui.value.ambientEnabled, next)
        _ui.update { it.copy(isMuted = next) }
    }

    fun toggleDarkMode() {
        val next = !_ui.value.isDarkMode
        repo.saveDarkMode(next)
        sound.play("click", _ui.value.isMuted)
        _ui.update { it.copy(isDarkMode = next) }
    }

    fun toggleHaptics() {
        val next = !_ui.value.isHapticsEnabled
        repo.saveHaptics(next)
        if (next) haptics.tick(true)
        _ui.update { it.copy(isHapticsEnabled = next) }
    }

    fun openSourceShortcut(shortcut: SourceShortcut) {
        when (shortcut) {
            SourceShortcut.SHOP -> openModal(ActiveModal.SHOP)
            SourceShortcut.SECT_SHOP -> openModal(ActiveModal.SECT_SHOP)
            SourceShortcut.ADVENTURE -> navigateTo(MainTab.ADVENTURE, 0)
            SourceShortcut.CULTIVATE -> navigateTo(MainTab.CULTIVATE, 0)
            SourceShortcut.NONE -> Unit
        }
    }

    fun toggleAmbient() {
        val next = !_ui.value.ambientEnabled
        sound.setAmbient(next, _ui.value.isMuted)
        _ui.update { it.copy(ambientEnabled = next) }
    }

    fun toggleLang() {
        val next = if (_ui.value.lang == Lang.ZH) Lang.EN else Lang.ZH
        repo.saveLang(next)
        _ui.update { it.copy(lang = next) }
    }

    // Core Cultivation Actions
    fun cmdMeditate(silent: Boolean = false) {
        if (!silent) {
            sound.play("meditate", _ui.value.isMuted)
            haptics.tick(_ui.value.isHapticsEnabled)
            triggerPixelAction(_ui.value.cultivationStance, 2400L)
        }
        val cur = s
        val cave = GameData.CAVE_LEVELS.getOrElse(cur.caveLv) { GameData.CAVE_LEVELS.first() }
        val baseRaw = 15 + Random.nextInt(20) + cur.realm * 4
        val gained = floor(baseRaw * StatsCalc.calcEff(cur) * (1.0 + cave.cultBonus)).toLong()
        val spGain = 3 + Random.nextInt(5) + cur.wit / 3
        val baseStone = floor((8 + cur.realm * 5 + cave.cultBonus * 25) * (0.9 + Random.nextDouble() * 0.35)).toLong()
        var extraStone = 0L
        var witBonus = 0
        var fullHeal = false
        if (Random.nextDouble() < 0.02 + cur.luck * 0.002) {
            witBonus++
            addLog(tr(lang, "✦ 灵台开阔，妙理顿悟！悟性 +1！", "✦ Epiphany! Wit +1!"), "dao")
        }
        if (Random.nextDouble() < 0.08 + cur.luck * 0.004) {
            val roll = Random.nextDouble()
            when {
                roll < 0.25 -> { witBonus++; addLog(tr(lang, "✦ 偶遇白发剑仙指点周天，悟性 +1！", "✦ Met a sword sage: Wit +1!"), "dao") }
                roll < 0.72 -> {
                    extraStone = floor(120 + cur.realm * 45 + Random.nextDouble() * (140 + cur.realm * 30)).toLong()
                    addLog(tr(lang, "✦ 得天降陨铁碎，售得灵石 +$extraStone！", "✦ Found meteor fragment: +$extraStone Stones!"), "gold")
                    addFloat("+$extraStone", 0xFF8F6B2EL)
                }
                else -> { fullHeal = true; addLog(tr(lang, "✦ 误食山野异果，气血灵力全满！", "✦ Found spirit fruit: Full HP/SP!"), "success") }
            }
        }
        if (!silent) addFloat("+$gained", 0xFF2E6F5EL)
        addLog(tr(lang, "闭目吐纳，修为 +$gained，灵石 +$baseStone，灵力 +$spGain。", "Meditated: +$gained Cult, +$baseStone Stones, +$spGain SP."), "info")
        val maxHp = StatsCalc.calcMaxHp(cur)
        val maxSp = StatsCalc.calcMaxSp(cur)
        advanceTime { p ->
            p.copy(
                cult = p.cult + gained,
                sp = if (fullHeal) maxSp else min(maxSp, p.sp + spGain),
                hp = if (fullHeal) maxHp else p.hp,
                wit = p.wit + witBonus,
                stones = p.stones + baseStone + extraStone,
                totalStones = p.totalStones + baseStone + extraStone,
                totalSeclude = p.totalSeclude + 1
            )
        }
        bumpDecree("meditate")
    }

    fun cmdToggleAutoMeditate() {
        sound.play("click", _ui.value.isMuted)
        if (s.realm < 1) {
            addLog(tr(lang, "达到【炼气二层】后方可开启自动打坐。", "Auto-Meditate unlocks at Qi Refining II."), "system")
            return
        }
        commit { it.copy(autoMeditate = !it.autoMeditate) }
    }

    fun cmdBreakthrough() {
        sound.play("click", _ui.value.isMuted)
        val rNext = GameData.REALMS.getOrNull(s.realm + 1) ?: run {
            addLog(tr(lang, "已达飞升圣界，无可突破。", "Already reached Ascension!"), "gold"); return
        }
        if (s.cult < rNext.cult) {
            addLog(tr(lang, "修为不足！需要 ${s.cult}/${rNext.cult}", "Insufficient cult: ${s.cult}/${rNext.cult}"), "danger"); return
        }
        val target = s.realm + 1
        if (target in GameData.TRIBULATION_REALMS) {
            val waves = if (target >= 15) 5 else 3
            val trib = ActiveTribulationState(
                targetRealm = target, wave = 1, totalWaves = waves, mitigationTurns = 0,
                waveLog = listOf(tr(lang, "⚡ 九天劫云汇聚！冲击【${rNext.name}】需抗过 $waves 道雷劫！", "⚡ Survive $waves lightning waves for ${I18n.realmLabel(lang, target, rNext.name)}!"))
            )
            _ui.update { it.copy(tribState = trib, activeModal = ActiveModal.TRIBULATION) }
        } else {
            _ui.update { it.copy(activeModal = ActiveModal.BREAKTHROUGH) }
        }
    }

    fun confirmBreakthrough() {
        val rNext = GameData.REALMS.getOrNull(s.realm + 1) ?: return
        val chance = min(0.96, rNext.baseChance + s.wit * 0.012 + s.btBoost + StatsCalc.getTribWeaponTotals(s).btBonus + StatsCalc.karmaBtBonus(s) + RootsData.getRootMeta(s.spiritualRoot).btBonus + if (s.season == 3) 0.03 else 0.0)
        if (Random.nextDouble() < chance) {
            sound.play("breakthrough", _ui.value.isMuted)
            haptics.success(_ui.value.isHapticsEnabled)
            val nr = s.realm + 1
            addLog(tr(lang, "✦✦✦ 恭喜突破至【${rNext.name}】！✦✦✦", "✦✦✦ Breakthrough! Reached ${I18n.realmLabel(lang, nr, rNext.name)}! ✦✦✦"), "success")
            commit { p ->
                val n = p.copy(realm = nr, cult = 0, btBoost = 0.0)
                n.copy(hp = StatsCalc.calcMaxHp(n), sp = StatsCalc.calcMaxSp(n))
            }
        } else {
            sound.play("fail", _ui.value.isMuted)
            haptics.fail(_ui.value.isHapticsEnabled)
            val loss = floor(s.cult * 0.5).toLong()
            addLog(tr(lang, "突破失败，修为折损 -$loss。", "Breakthrough failed! Lost -$loss cult."), "danger")
            commit { p -> p.copy(cult = max(0L, p.cult - loss), btBoost = 0.0, hp = max(5, floor(p.hp * 0.6).toInt())) }
        }
        _ui.update { it.copy(activeModal = ActiveModal.NONE) }
        advanceTime { it }
    }

    fun resolveTribulationWave(mode: TribulationMode) {
        val trib = _ui.value.tribState ?: return
        if (trib.activeOmen != null) return
        val targetObj = GameData.REALMS.getOrNull(trib.targetRealm) ?: return
        val maxHp = StatsCalc.calcMaxHp(s)
        var curInv = s.inv
        var prefix = ""
        if (mode == TribulationMode.SHIELD && s.sp < 20) {
            addLog(tr(lang, "灵力不足 20！", "Need 20 SP!"), "danger"); return
        }
        if (mode == TribulationMode.PILL) {
            if (countItem("pill_trib") <= 0) { addLog(tr(lang, "暂无渡劫丹！", "No Tribulation Pill!"), "danger"); return }
            curInv = removeItemFromInv(curInv, "pill_trib", 1)
            prefix = tr(lang, "服渡劫丹，", "Used pill, ")
        } else if (mode == TribulationMode.SHIELD) prefix = tr(lang, "祭金钟护体，", "Golden Bell, ")
        else if (mode == TribulationMode.TEMPER) prefix = tr(lang, "引雷淬体，", "Tempered body, ")

        val res = TribulationSystem.calcWaveDamage(maxHp, StatsCalc.calcDef(s), trib.wave, StatsCalc.getTribWeaponTotals(s).btBonus, mode, trib.mitigationTurns)
        var nextHp = min(maxHp, s.hp + floor(maxHp * res.healPct).toInt()) - res.damage
        nextHp = max(0, nextHp)
        val nextSp = max(0, s.sp - res.spCost)
        val bBone = trib.bonusBone + res.boneGain
        val bWit = trib.bonusWit + res.witGain
        val bStones = trib.bonusStones + res.stoneBonus
        val line = tr(lang, "第 ${trib.wave}/${trib.totalWaves} 道雷劫！${prefix}受 ${res.damage} 雷伤。", "Wave ${trib.wave}/${trib.totalWaves}: ${prefix}took ${res.damage} DMG.")

        if (nextHp <= 0) {
            sound.play("fail", _ui.value.isMuted)
            haptics.fail(_ui.value.isHapticsEnabled)
            val loss = floor(s.cult * 0.45).toLong()
            addLog(tr(lang, "⚡ 渡劫失败！修为折损 -$loss。", "⚡ Tribulation failed! Lost -$loss cult."), "danger")
            commit { p -> p.copy(inv = curInv, cult = max(0L, p.cult - loss), btBoost = 0.0, hp = max(10, floor(maxHp * 0.25).toInt()), sp = nextSp) }
            _ui.update { it.copy(tribState = null, activeModal = ActiveModal.NONE) }
            return
        }
        if (trib.wave >= trib.totalWaves) {
            sound.play("breakthrough", _ui.value.isMuted)
            haptics.success(_ui.value.isHapticsEnabled)
            addLog(tr(lang, "✦✦✦ 渡劫成功！晋升【${targetObj.name}】！✦✦✦", "✦✦✦ Survived! Reached ${I18n.realmLabel(lang, trib.targetRealm, targetObj.name)}! ✦✦✦"), "success")
            commit { p ->
                val n = p.copy(inv = curInv, realm = trib.targetRealm, cult = 0, btBoost = 0.0, bone = p.bone + bBone, wit = p.wit + bWit, stones = p.stones + bStones, totalStones = p.totalStones + bStones, karma = p.karma + trib.bonusKarma)
                n.copy(hp = StatsCalc.calcMaxHp(n), sp = StatsCalc.calcMaxSp(n))
            }
            _ui.update { it.copy(tribState = null, activeModal = ActiveModal.NONE) }
            advanceTime { it }
            return
        }
        sound.play("battle", _ui.value.isMuted)
        haptics.crit(_ui.value.isHapticsEnabled)
        commit { p -> p.copy(inv = curInv, hp = nextHp, sp = nextSp) }
        _ui.update {
            it.copy(tribState = trib.copy(wave = trib.wave + 1, mitigationTurns = res.nextMitigation, activeOmen = TribulationSystem.pickOmen(trib.wave), bonusBone = bBone, bonusWit = bWit, bonusStones = bStones, temperedWaves = trib.temperedWaves + if (mode == TribulationMode.TEMPER) 1 else 0, waveLog = (trib.waveLog + line).takeLast(5)))
        }
    }

    fun resolveTribulationOmen(choice: TribulationOmenChoice) {
        val trib = _ui.value.tribState ?: return
        val maxHp = StatsCalc.calcMaxHp(s)
        val nextHp = (s.hp + (maxHp * choice.hpDeltaPct).toInt()).coerceIn(5, maxHp)
        sound.play(if (choice.hpDeltaPct < 0) "battle" else "loot", _ui.value.isMuted)
        commit { p -> p.copy(hp = nextHp, inv = choice.oreId?.let { addItemToInv(p.inv, it, 1) } ?: p.inv) }
        val line = tr(lang, "✦ ${choice.outcomeZh}", "✦ ${choice.outcomeEn}")
        addLog(line, "gold")
        _ui.update { it.copy(tribState = trib.copy(activeOmen = null, mitigationTurns = trib.mitigationTurns + choice.mitigationDelta, bonusBone = trib.bonusBone + choice.bone, bonusWit = trib.bonusWit + choice.wit, bonusStones = trib.bonusStones + choice.stones, bonusKarma = trib.bonusKarma + choice.karma, waveLog = (trib.waveLog + line).takeLast(5))) }
    }

    fun cmdGatherHerbs() {
        sound.play("click", _ui.value.isMuted)
        if (s.exploreEnergy < 12) { addLog(tr(lang, "精力不足 12，请先歇息。", "Need 12 energy."), "danger"); return }
        triggerPixelAction("gather", 2800L)
        val roll = Random.nextDouble()
        val cave = GameData.CAVE_LEVELS.getOrElse(s.caveLv) { GameData.CAVE_LEVELS.first() }
        var stoneGain = 0L
        var itemId: String? = null
        when {
            roll < 0.40 -> { itemId = "herb"; if (Random.nextDouble() < 0.45) stoneGain = (14 + s.realm * 5 + Random.nextInt(16)).toLong(); addLog(tr(lang, "采得【灵草】×1", "Gathered Spirit Herb ×1"), "gold") }
            roll < 0.65 -> { itemId = "herb_adv"; if (Random.nextDouble() < 0.45) stoneGain = (18 + s.realm * 6 + Random.nextInt(20)).toLong(); addLog(tr(lang, "发现【灵芝】×1", "Found Lingzhi ×1"), "gold") }
            else -> { stoneGain = floor((45 + s.realm * 18 + Random.nextInt(45)) * (1 + cave.gatherBonus)).toLong(); addLog(tr(lang, "采得灵石 +$stoneGain！", "Mined +$stoneGain Stones!"), "success") }
        }
        advanceTime { p -> p.copy(inv = itemId?.let { addItemToInv(p.inv, it, 1) } ?: p.inv, stones = p.stones + stoneGain, totalStones = p.totalStones + stoneGain, exploreEnergy = p.exploreEnergy - 12) }
    }

    fun cmdMineStones() {
        sound.play("loot", _ui.value.isMuted)
        if (s.exploreEnergy < 15) { addLog(tr(lang, "体力不足 15，请先歇息。", "Need 15 energy."), "danger"); return }
        triggerPixelAction("mine", 2800L)
        val cave = GameData.CAVE_LEVELS.getOrElse(s.caveLv) { GameData.CAVE_LEVELS.first() }
        val fb = StatsCalc.getFormationBonus(s)
        val stoneGain = floor((75 + s.realm * 28 + Random.nextInt(65)) * (1 + cave.gatherBonus) * (1 + (fb["loot"] ?: 0.0) * 0.35)).toLong()
        val ore = when {
            s.realm >= 5 && Random.nextDouble() < 0.12 -> "stone_high"
            Random.nextDouble() < 0.30 -> "stone_up"
            Random.nextDouble() < 0.35 -> "ore_cold_iron"
            else -> null
        }
        addLog(tr(lang, "⛏ 开凿灵脉获灵石 +$stoneGain${ore?.let { " 与 ${GameData.ITEM_MAP[it]?.name}" } ?: ""}！", "⛏ Mined +$stoneGain Stones!"), "gold")
        advanceTime { p -> p.copy(inv = ore?.let { addItemToInv(p.inv, it, 1) } ?: p.inv, stones = p.stones + stoneGain, totalStones = p.totalStones + stoneGain, exploreEnergy = p.exploreEnergy - 15) }
    }

    fun cmdRest() {
        sound.play("click", _ui.value.isMuted)
        triggerPixelAction("rest", 3000L)
        val mhp = StatsCalc.calcMaxHp(s); val msp = StatsCalc.calcMaxSp(s)
        val cave = GameData.CAVE_LEVELS.getOrElse(s.caveLv) { GameData.CAVE_LEVELS.first() }
        val st = StatsCalc.getSectTechBonus(s)
        val bonus = 0.35 + cave.restBonus + (if (st?.effect == "rest") st.valAmount else 0.0)
        val hpG = floor(mhp * bonus).toInt(); val spG = floor(msp * bonus).toInt()
        addLog(tr(lang, "安神养息：生命 +$hpG，灵力 +$spG，体力 +35。", "Rested: +$hpG HP, +$spG SP, +35 Energy."), "info")
        advanceTime { p -> p.copy(hp = min(mhp, p.hp + hpG), sp = min(msp, p.sp + spG), exploreEnergy = min(p.maxExploreEnergy, p.exploreEnergy + 35)) }
    }

    // Adventure, Combat, Secret Realm & Demon Tower
    fun enterZone(idx: Int) {
        val z = GameData.ZONES.getOrNull(idx) ?: return
        if (s.realm < z.minRealm) { addLog(tr(lang, "境界不足！需要 ${GameData.REALMS[z.minRealm].name}", "Realm too low!"), "danger"); return }
        sound.play("click", _ui.value.isMuted)
        commit { it.copy(curZone = idx, zoneFloor = 0) }
    }

    fun leaveZone() { commit { it.copy(curZone = -1, zoneFloor = 0) } }

    fun cmdExploreZone() {
        if (_ui.value.activeBattle != null) return
        if (s.curZone < 0) { addLog(tr(lang, "请先选择一处秘境。", "Select a zone first."), "system"); return }
        if (s.exploreEnergy < 15) { addLog(tr(lang, "体力不足 15。", "Need 15 energy."), "danger"); return }
        val zone = GameData.ZONES[s.curZone]
        val floorNum = s.zoneFloor + 1
        val fb = StatsCalc.getFormationBonus(s)
        val expMult = 1.0 + (fb["battleExp"] ?: 0.0)
        val lootBoost = (fb["loot"] ?: 0.0) + if (s.sect == "beast") 0.1 else 0.0

        if (floorNum >= zone.floors) {
            sound.play("battle", _ui.value.isMuted)
            val b = zone.boss
            commit { p -> p.copy(exploreEnergy = max(0, p.exploreEnergy - 15)) }
            _ui.update { it.copy(autoBattleLastPillRound = -1, activeBattle = ActiveBattle(b.name, true, zoneIdx = s.curZone, maxHp = b.hp, hp = b.hp, atk = b.atk, def = b.def, stoneReward = floor(b.stoneReward * (1 + lootBoost * 0.4)).toLong(), cultReward = floor(b.cultReward * expMult).toLong(), lootId = b.loot, battleLog = listOf(BattleLogEntry("镇域首领【${b.name}】现身！", "enemy")))) }
            return
        }
        val encounterChance = if (s.activeCompanion == "hanli") 0.32 else 0.22
        if (Random.nextDouble() < encounterChance) {
            val ev = EncounterData.pickRandom()
            _ui.update { it.copy(activeEncounter = ev, encounterOutcome = null, activeModal = ActiveModal.ENCOUNTER) }
            advanceTime { p -> p.copy(zoneFloor = p.zoneFloor + 1, exploreEnergy = p.exploreEnergy - 15) }
            return
        }
        val roll = Random.nextDouble()
        if (roll < 0.34) {
            sound.play("battle", _ui.value.isMuted)
            val mob = GameData.MONSTERS.filter { it.zone == s.curZone }.randomOrNull() ?: GameData.MONSTERS.first()
            val sHp = floor(mob.hp * (1 + s.realm * 0.12)).toInt()
            val sAtk = floor(mob.atk * (1 + s.realm * 0.08)).toInt()
            val sDef = floor(mob.def * (1 + s.realm * 0.06)).toInt()
            val stR = floor((mob.stoneMin + Random.nextInt(mob.stoneMax - mob.stoneMin + 1)) * (1 + lootBoost * 0.4 + s.realm * 0.08)).toLong()
            val cR = floor(mob.cult * 1.5 * expMult).toLong()
            commit { p -> p.copy(exploreEnergy = max(0, p.exploreEnergy - 15)) }
            _ui.update { it.copy(autoBattleLastPillRound = -1, activeBattle = ActiveBattle(mob.name, false, zoneIdx = s.curZone, maxHp = sHp, hp = sHp, atk = sAtk, def = sDef, stoneReward = stR, cultReward = cR, battleLog = listOf(BattleLogEntry("遭遇【${mob.name}】！", "enemy")))) }
        } else if (roll < 0.72) {
            sound.play("loot", _ui.value.isMuted)
            val totalWeight = zone.loot.sumOf { it.weight.coerceAtLeast(1) }
            var pick = Random.nextInt(totalWeight)
            val loot = zone.loot.firstOrNull { pick -= it.weight.coerceAtLeast(1); pick < 0 } ?: zone.loot.first()
            val sg = (zone.stoneMin + Random.nextInt(zone.stoneMax - zone.stoneMin + 1)).toLong()
            val cg = (zone.cultMin + Random.nextInt(zone.cultMax - zone.cultMin + 1)).toLong()
            val isRareGear = loot.id in setOf("sword_gold", "sword_ancient", "armor_cloth", "armor_iron", "ring", "ring_adv", "ring_void", "sword_void_jade", "armor_void_jade")
            addLog(tr(lang, "探索第 $floorNum 层：获【${loot.name}】×1、灵石 +$sg、修为 +$cg。", "Floor $floorNum: Found ${loot.name} ×1, +$sg Stones."), "gold")
            advanceTime { p ->
                val ach = if (isRareGear && "treasure_hunter" !in p.achieved) p.achieved + "treasure_hunter" else p.achieved
                p.copy(inv = addItemToInv(p.inv, loot.id, 1), stones = p.stones + sg, totalStones = p.totalStones + sg, cult = p.cult + cg, zoneFloor = p.zoneFloor + 1, exploreEnergy = p.exploreEnergy - 15, achieved = ach)
            }
        } else {
            val cg = (zone.cultMin + Random.nextInt(zone.cultMax - zone.cultMin + 1)).toLong()
            addLog(tr(lang, "第 $floorNum 层静谧无事，感悟修为 +$cg。", "Floor $floorNum quiet: +$cg Cult."), "info")
            advanceTime { p -> p.copy(cult = p.cult + cg, zoneFloor = p.zoneFloor + 1, exploreEnergy = p.exploreEnergy - 15) }
        }
    }

    fun chooseEncounter(choice: EncounterChoice) {
        if (choice.costStones > 0 && s.stones < choice.costStones) {
            addLog(tr(lang, "灵石不足！", "Not enough stones!"), "danger"); return
        }
        val out = choice.resolve(s.realm, StatsCalc.calcLuck(s), s.spiritualRoot?.id ?: "mixed_five")
        sound.play(if (out.tone == "danger") "fail" else "loot", _ui.value.isMuted)
        commit { p ->
            var inv = p.inv
            out.items.forEach { inv = addItemToInv(inv, it.id, it.qty) }
            val mhp = StatsCalc.calcMaxHp(p)
            p.copy(stones = max(0L, p.stones + out.stones), totalStones = p.totalStones + max(0L, out.stones), cult = p.cult + out.cult, hp = (p.hp + out.hpDelta).coerceIn(5, mhp), bone = p.bone + out.bone, wit = p.wit + out.wit, luck = p.luck + out.luck, inv = inv)
        }
        addLog(tr(lang, out.logZh, out.logEn), out.tone)
        _ui.update { it.copy(encounterOutcome = out) }
    }

    fun continueEncounter() {
        val next = _ui.value.encounterOutcome?.nextEvent
        if (next != null) {
            _ui.update { it.copy(activeEncounter = next, encounterOutcome = null) }
        } else {
            _ui.update { it.copy(activeEncounter = null, encounterOutcome = null, activeModal = ActiveModal.NONE) }
        }
    }

    fun cmdChallengeTower() {
        if (_ui.value.activeBattle != null) return
        sound.play("battle", _ui.value.isMuted)
        val f = s.towerFloor
        val isBoss = f % 5 == 0
        val hp = floor((70 + f * 48) * if (isBoss) 2.2 else 1.0).toInt()
        val atk = floor((14 + f * 9) * if (isBoss) 1.35 else 1.0).toInt()
        val def = floor((5 + f * 4.5) * if (isBoss) 1.3 else 1.0).toInt()
        val name = if (isBoss) "第${f}层镇塔妖王" else "第${f}层塔傀"
        val stoneR = floor((80 + f * 45) * (if (isBoss) 2.5 else 1.0) * StatsCalc.karmaStoneMult(s)).toLong()
        val cultR = floor((60 + f * 35) * if (isBoss) 2.2 else 1.0).toLong()
        _ui.update { it.copy(activeBattle = ActiveBattle(name, isBoss, isTower = true, towerFloor = f, maxHp = hp, hp = hp, atk = atk, def = def, stoneReward = stoneR, cultReward = cultR, lootId = if (isBoss) "ore_star_silver" else null, battleLog = listOf(BattleLogEntry("登临妖塔【$name】！", "enemy")))) }
    }

    private fun buildPlayerCombatStats(): CombatPlayerStats {
        val fb = StatsCalc.getFormationBonus(s); val pb = StatsCalc.getPetBonus(s)
        val dh = StatsCalc.getDaoHeartBonus(s); val st = StatsCalc.getSectTechBonus(s)
        val ax = StatsCalc.getAffixTotals(s)
        val crit = (fb["crit"] ?: 0.0) / 100.0 + (dh?.critChance ?: 0.0) + (if (st?.effect == "crit") st.valAmount else 0.0) + (ax["crit"] ?: 0.0) / 100.0 + 0.08
        val dodge = (fb["dodge"] ?: 0.0) / 100.0 + (pb["dodge"] ?: 0.0) + (dh?.dodgeBonus ?: 0.0)
        val regen = (fb["regen"] ?: 0.0) + if (s.heartMethods.any { it.bonus == "regen" }) 0.05 else 0.0
        val fireBonus = s.heartMethods.filter { it.bonus == "fireDmg" }.sumOf { it.valAmount } + (pb["fireDmgPet"] ?: 0.0)
        val iceBonus = s.heartMethods.filter { it.bonus == "iceDmg" }.sumOf { it.valAmount }
        val thunderBonus = s.heartMethods.filter { it.bonus == "thunderDmg" }.sumOf { it.valAmount }
        val elem = fireBonus + iceBonus + thunderBonus
        return CombatPlayerStats(
            s.hp, StatsCalc.calcMaxHp(s), s.sp, StatsCalc.calcMaxSp(s), StatsCalc.calcAtk(s), StatsCalc.calcDef(s),
            crit, dodge, ax["pierce"] ?: 0.0, ax["lifesteal"] ?: 0.0, 1.0 + (dh?.spCostBonus ?: 0.0),
            regen, (fb["spRegen"] ?: 0.0) + (pb["spRegen"] ?: 0.0) + (dh?.spRegenBonus ?: 0.0), elem,
            fireBonus = fireBonus, iceBonus = iceBonus, thunderBonus = thunderBonus
        )
    }

    fun cmdBattleAction(action: String) {
        val battle = _ui.value.activeBattle ?: return
        val p = buildPlayerCombatStats()
        val res = if (action == "attack") {
            CombatSystem.basicAttack(p, battle.hp, battle.def, battle.shieldTurns)
        } else {
            val sk = GameData.SKILLS.find { it.id == action } ?: return
            CombatSystem.useSkill(p, sk, s.skillLv[sk.id] ?: 1, battle.hp, battle.def, battle.shieldTurns) ?: run {
                addLog(tr(lang, "灵力不足！", "Not enough SP!"), "danger"); return
            }
        }
        val newLogs = battle.battleLog.toMutableList()
        when (res.kind) {
            "heal" -> newLogs.add(BattleLogEntry("施展回春术，恢复气血 +${res.healed}", "heal"))
            "shield" -> newLogs.add(BattleLogEntry("祭出金钟罩，护体 ${res.nextShieldTurns} 回合", "gold"))
            else -> newLogs.add(BattleLogEntry("${if (res.isCrit) "暴击！" else ""}造成 ${res.damageDealt} 伤害${if (res.healed > 0) " (吸+${res.healed})" else ""}", "player"))
        }
        if (res.nextEnemyHp <= 0) {
            sound.play("loot", _ui.value.isMuted)
            haptics.success(_ui.value.isHapticsEnabled)
            addLog(tr(lang, "⚔ 击败【${battle.name}】！灵石 +${battle.stoneReward}，修为 +${battle.cultReward}。", "⚔ Defeated ${battle.name}: +${battle.stoneReward} Stones, +${battle.cultReward} Cult."), "gold")
            commit { prev ->
                var inv = prev.inv
                battle.lootId?.let { inv = addItemToInv(inv, it, 1) }
                val nTower = if (battle.isTower) prev.towerFloor + 1 else prev.towerFloor
                val bestT = if (battle.isTower) max(prev.towerBestFloor, battle.towerFloor) else prev.towerBestFloor
                val cleared = if (!battle.isTower && battle.isBoss) prev.zonesCleared + 1 else prev.zonesCleared
                val zFloor = if (!battle.isTower) (if (battle.isBoss) 0 else prev.zoneFloor + 1) else prev.zoneFloor
                val curZ = if (!battle.isTower && battle.isBoss) -1 else prev.curZone
                prev.copy(hp = res.nextPlayerHp, sp = res.nextPlayerSp, stones = prev.stones + battle.stoneReward, totalStones = prev.totalStones + battle.stoneReward, cult = prev.cult + battle.cultReward, inv = inv, battleWins = prev.battleWins + 1, totalBattles = prev.totalBattles + 1, towerFloor = nTower, towerBestFloor = bestT, zonesCleared = cleared, zoneFloor = zFloor, curZone = curZ, karma = prev.karma + if (battle.isTower && battle.isBoss) 1 else 0)
            }
            bumpDecree("battle")
            _ui.update { it.copy(activeBattle = null, autoBattle = false, autoBattleLastPillRound = -1) }
            return
        }
        val et = CombatSystem.enemyTurn(p, res.nextPlayerHp, res.nextPlayerSp, battle.atk, battle.isBoss, res.nextShieldTurns)
        if (et.dodged) newLogs.add(BattleLogEntry("身法轻灵，闪避攻击！", "info"))
        else newLogs.add(BattleLogEntry("受到 ${et.damageTaken} 伤害${if (et.shielded) " (护盾减伤)" else ""}", "enemy"))
        if (et.nextPlayerHp <= 0) {
            sound.play("fail", _ui.value.isMuted)
            haptics.fail(_ui.value.isHapticsEnabled)
            addLog(tr(lang, "不敌【${battle.name}】，暂退调息。", "Defeated by ${battle.name}, retreating."), "danger")
            commit { prev -> prev.copy(hp = max(10, floor(p.maxHp * 0.25).toInt()), sp = et.nextPlayerSp, totalBattles = prev.totalBattles + 1) }
            _ui.update { it.copy(activeBattle = null, autoBattle = false, autoBattleLastPillRound = -1) }
            return
        }
        sound.play("battle", _ui.value.isMuted)
        if (res.isCrit) haptics.crit(_ui.value.isHapticsEnabled)
        commit { it.copy(hp = et.nextPlayerHp, sp = et.nextPlayerSp) }
        _ui.update { it.copy(activeBattle = battle.copy(hp = res.nextEnemyHp, round = battle.round + 1, shieldTurns = et.nextShieldTurns, battleLog = newLogs.takeLast(8))) }
    }

    fun cmdToggleAutoBattle() {
        sound.play("click", _ui.value.isMuted)
        _ui.update { it.copy(autoBattle = !it.autoBattle) }
    }

    fun cmdToggleAutoSkill() {
        sound.play("click", _ui.value.isMuted)
        _ui.update { it.copy(autoSkill = !it.autoSkill) }
    }

    fun cmdToggleAutoPotion() {
        sound.play("click", _ui.value.isMuted)
        _ui.update { it.copy(autoPotion = !it.autoPotion) }
    }

    private fun executeSmartAutoBattleTick() {
        val cur = _ui.value
        val battle = cur.activeBattle ?: return
        val p = buildPlayerCombatStats()

        // 1. Auto-Potion priority: at most 1 pill per battle round so auto-battle never drains the entire bag
        if (cur.autoPotion && cur.autoBattleLastPillRound != battle.round) {
            if (p.hp < p.maxHp * 0.40) {
                val healPill = listOf("pill_life", "herb_spirit", "herb_adv", "herb")
                    .firstOrNull { countItem(it) > 0 }
                if (healPill != null) {
                    _ui.update { it.copy(autoBattleLastPillRound = battle.round) }
                    cmdUseBattlePill(healPill)
                    return
                }
            }
            if (p.sp < p.maxSp * 0.15) {
                val spPill = listOf("pill_qi", "pill_spirit")
                    .firstOrNull { countItem(it) > 0 }
                if (spPill != null) {
                    _ui.update { it.copy(autoBattleLastPillRound = battle.round) }
                    cmdUseBattlePill(spPill)
                    return
                }
            }
        }

        // 2. Smart Auto-Skill selection (using effective SP cost, skill level, and element bonus)
        if (cur.autoSkill) {
            val unlocked = GameData.SKILLS.filter { s.realm >= it.minRealm }
            val affordable = unlocked.filter { sk ->
                val effCost = max(1, floor(sk.spCost * p.spCostMult).toInt())
                p.sp >= effCost
            }
            // Heal skill when HP < 55%
            val healSk = affordable.firstOrNull { (it.healPct ?: 0.0) > 0.0 }
            if (healSk != null && p.hp < p.maxHp * 0.55) {
                cmdBattleAction(healSk.id)
                return
            }
            // Shield skill against Boss when unshielded
            val shieldSk = affordable.firstOrNull { it.shield }
            if (shieldSk != null && battle.isBoss && battle.shieldTurns == 0) {
                cmdBattleAction(shieldSk.id)
                return
            }
            // Best offensive skill if SP reserve is healthy (>= 25%) or fighting a Boss
            val offSk = affordable
                .filter { (it.healPct ?: 0.0) <= 0.0 && !it.shield }
                .maxByOrNull { sk ->
                    val lvMult = 1.0 + (max(1, s.skillLv[sk.id] ?: 1) - 1) * 0.18
                    val trueD = sk.trueDmg ?: 0
                    if (trueD > 0) {
                        trueD * lvMult + p.atk * 0.9
                    } else {
                        val el = when (sk.id) {
                            "fire" -> p.fireBonus
                            "ice" -> p.iceBonus
                            "thunder" -> p.thunderBonus
                            else -> 0.0
                        }
                        (sk.dmgMult ?: 1.0) * lvMult * (1.0 + el) * p.atk
                    }
                }
            if (offSk != null && (p.sp >= p.maxSp * 0.25 || battle.isBoss)) {
                cmdBattleAction(offSk.id)
                return
            }
        }

        // 3. Fallback basic attack
        cmdBattleAction("attack")
    }

    fun cmdFleeBattle() {
        sound.play("click", _ui.value.isMuted)
        addLog(tr(lang, "化作遁光脱离战场。", "Fled the battle."), "info")
        _ui.update { it.copy(activeBattle = null, autoBattle = false) }
    }

    private fun applyRestoreConsumable(p: GameState, id: String, def: Item, mhp: Int, msp: Int, healMult: Double): Triple<GameState, String, String>? {
        return when (def.effect) {
            "heal" -> {
                val amt = (def.valAmount * healMult).toInt()
                Triple(
                    p.copy(hp = min(mhp, p.hp + amt), inv = removeItemFromInv(p.inv, id, 1)),
                    tr(lang, "服下【${def.name}】，回复气血 +$amt。", "Used ${I18n.itemName(lang, id, def.name)}: +$amt HP"),
                    "success"
                )
            }
            "fullHeal" -> Triple(
                p.copy(hp = mhp, sp = msp, inv = removeItemFromInv(p.inv, id, 1)),
                tr(lang, "服下【${def.name}】，气血灵力全满！", "Used ${I18n.itemName(lang, id, def.name)}: Full HP & SP!"),
                "success"
            )
            "spHeal", "spBoost" -> {
                val amt = (def.valAmount * healMult).toInt()
                Triple(
                    p.copy(sp = min(msp, p.sp + amt), inv = removeItemFromInv(p.inv, id, 1)),
                    tr(lang, "服下【${def.name}】，回复灵力 +$amt。", "Used ${I18n.itemName(lang, id, def.name)}: +$amt SP"),
                    "info"
                )
            }
            else -> null
        }
    }

    fun cmdUseBattlePill(pillId: String) {
        if (countItem(pillId) <= 0) return
        val mhp = StatsCalc.calcMaxHp(s); val msp = StatsCalc.calcMaxSp(s)
        val item = GameData.ITEM_MAP[pillId] ?: return
        val healMult = if (s.activeCompanion == "yaoyi") 1.15 else 1.0
        var note: String? = null
        commit { p ->
            val applied = applyRestoreConsumable(p, pillId, item, mhp, msp, healMult)
            if (applied != null) {
                note = applied.second
                applied.first
            } else p
        }
        if (note != null) sound.play("loot", _ui.value.isMuted)
        note?.let { msg ->
            _ui.update { st ->
                st.activeBattle?.let { b ->
                    st.copy(activeBattle = b.copy(battleLog = (b.battleLog + BattleLogEntry(msg, "heal")).takeLast(8)))
                } ?: st
            }
        }
    }

    fun cmdUpgradeSkill(skillId: String) {
        val sk = GameData.SKILLS.find { it.id == skillId } ?: return
        val lv = s.skillLv[skillId] ?: 1
        val cost = lv * 180L
        if (s.stones < cost) { addLog(tr(lang, "灵石不足 ($cost)。", "Need $cost stones."), "danger"); return }
        if (lv >= sk.maxLevel) return
        sound.play("chime", _ui.value.isMuted)
        commit { p -> p.copy(stones = p.stones - cost, skillLv = p.skillLv + (skillId to lv + 1), skills = if (skillId in p.skills) p.skills else p.skills + skillId) }
        addLog(tr(lang, "【${sk.name}】升至 Lv.${lv + 1}！", "${sk.name} upgraded to Lv.${lv + 1}!"), "success")
    }

    // 5x5 Secret Realm Grid
    fun startSecretRealm() {
        sound.play("chime", _ui.value.isMuted)
        _ui.update { it.copy(realmGrid = SecretRealmSystem.generateFloor(1)) }
    }

    fun stepSecretRealm(x: Int, y: Int) {
        val grid = _ui.value.realmGrid ?: return
        val res = SecretRealmSystem.step(grid, x, y, s.realm) ?: return
        sound.play(res.sound, _ui.value.isMuted)
        addLog(tr(lang, res.logZh, res.logEn), if (res.sound == "fail") "danger" else "gold")
        commit { p ->
            var inv = p.inv
            res.items.forEach { inv = addItemToInv(inv, it.id, it.qty) }
            val mhp = StatsCalc.calcMaxHp(p)
            val hpNext = (p.hp + (mhp * res.hpDeltaPct).toInt()).coerceIn(5, mhp)
            val nextBest = max(p.roguelikeBestFloor, if (res.advanceFloor) grid.floor + 1 else grid.floor)
            p.copy(stones = p.stones + res.stoneDelta, totalStones = p.totalStones + res.stoneDelta, cult = p.cult + res.cultDelta, hp = hpNext, inv = inv, roguelikeBestFloor = nextBest)
        }
        if (res.advanceFloor) bumpDecree("roguelike")
        val nextGrid = if (res.advanceFloor) SecretRealmSystem.generateFloor(grid.floor + 1).copy(haulStones = res.nextGrid.haulStones, haulCult = res.nextGrid.haulCult, haulItems = res.nextGrid.haulItems, statusMessage = res.logZh) else res.nextGrid
        _ui.update { it.copy(realmGrid = nextGrid) }
    }

    fun retreatSecretRealm() {
        _ui.update { it.copy(realmGrid = null) }
        addLog(tr(lang, "从残图秘境安全撤离。", "Exited the fogged sanctum."), "info")
    }

    // Inventory, Equipment, Shop & Auction
    fun useOrEquipItem(id: String) {
        val def = GameData.ITEM_MAP[id] ?: return
        if (countItem(id) <= 0) return
        val mhp = StatsCalc.calcMaxHp(s); val msp = StatsCalc.calcMaxSp(s)
        val healMult = if (s.activeCompanion == "yaoyi") 1.15 else 1.0
        var logMsg: Pair<String, String>? = null
        var handled = true
        commit { p ->
            when (def.effect) {
                "atk", "def", "hp", "eff" -> {
                    val eq = when (def.effect) {
                        "atk" -> p.equipped.copy(weapon = id)
                        "def" -> p.equipped.copy(armor = id)
                        "hp" -> p.equipped.copy(accessory = id)
                        else -> p.equipped.copy(ring = id)
                    }
                    val (ea, ed, ehEf) = StatsCalc.computeEquipBonuses(eq, p.equipLv)
                    logMsg = tr(lang, "装备【${def.name}】！", "Equipped ${I18n.itemName(lang, id, def.name)}!") to "success"
                    p.copy(equipped = eq, eqAtk = ea, eqDef = ed, eqHp = ehEf.first, eqEff = ehEf.second)
                }
                "cult" -> {
                    logMsg = tr(lang, "服下【${def.name}】，修为 +${def.valAmount.toLong()}。", "Cult +${def.valAmount.toLong()}") to "dao"
                    p.copy(cult = p.cult + def.valAmount.toLong(), inv = removeItemFromInv(p.inv, id, 1))
                }
                "heal", "fullHeal", "spHeal", "spBoost" -> {
                    val applied = applyRestoreConsumable(p, id, def, mhp, msp, healMult)
                    if (applied != null) {
                        logMsg = applied.second to applied.third
                        applied.first
                    } else { handled = false; p }
                }
                "energy" -> {
                    logMsg = tr(lang, "服下【${def.name}】，体力 +${def.valAmount.toInt()}。", "Energy +${def.valAmount.toInt()}") to "success"
                    p.copy(exploreEnergy = min(p.maxExploreEnergy, p.exploreEnergy + def.valAmount.toInt()), inv = removeItemFromInv(p.inv, id, 1))
                }
                "btBoost" -> {
                    logMsg = tr(lang, "服下【${def.name}】，破境概率 +${(def.valAmount * 100).toInt()}%。", "Breakthrough +${(def.valAmount * 100).toInt()}%!") to "gold"
                    p.copy(btBoost = p.btBoost + def.valAmount, inv = removeItemFromInv(p.inv, id, 1))
                }
                "bone" -> {
                    logMsg = tr(lang, "服下【${def.name}】，根骨 +${def.valAmount.toInt()}。", "Bone +${def.valAmount.toInt()}") to "gold"
                    p.copy(bone = p.bone + def.valAmount.toInt(), inv = removeItemFromInv(p.inv, id, 1))
                }
                "luck" -> {
                    logMsg = tr(lang, "服下【${def.name}】，气运 +${def.valAmount.toInt()}。", "Luck +${def.valAmount.toInt()}") to "gold"
                    p.copy(luck = p.luck + def.valAmount.toInt(), inv = removeItemFromInv(p.inv, id, 1))
                }
                "dao" -> {
                    logMsg = tr(lang, "服下【${def.name}】，悟道 +${def.valAmount.toInt()}。", "Insight +${def.valAmount.toInt()}") to "dao"
                    p.copy(daoComprehend = p.daoComprehend + def.valAmount.toInt(), inv = removeItemFromInv(p.inv, id, 1))
                }
                "recipe" -> if (def.recipeId != null && def.recipeId !in p.recipes) {
                    logMsg = tr(lang, "习得丹方【${def.name}】！", "Learned recipe!") to "success"
                    p.copy(recipes = p.recipes + def.recipeId, inv = removeItemFromInv(p.inv, id, 1))
                } else {
                    handled = false
                    logMsg = tr(lang, "已掌握此丹方。", "Recipe already learned.") to "info"
                    p
                }
                "blueprint" -> if (def.blueprintId != null && def.blueprintId !in p.blueprints) {
                    logMsg = tr(lang, "习得图谱【${def.name}】！", "Learned blueprint!") to "success"
                    p.copy(blueprints = p.blueprints + def.blueprintId, inv = removeItemFromInv(p.inv, id, 1))
                } else {
                    handled = false
                    logMsg = tr(lang, "已掌握此图谱。", "Blueprint already learned.") to "info"
                    p
                }
                "hm" -> {
                    val hm = GameData.HEART_METHODS.find { it.id == id }
                    if (hm != null && p.heartMethods.none { it.id == id }) {
                        logMsg = tr(lang, "修习心法【${hm.name}】！", "Learned ${hm.name}!") to "dao"
                        p.copy(heartMethods = p.heartMethods + hm, inv = removeItemFromInv(p.inv, id, 1))
                    } else {
                        handled = false
                        logMsg = tr(lang, "已修习此心法。", "Already learned.") to "info"
                        p
                    }
                }
                else -> { handled = false; p }
            }
        }
        if (handled) sound.play("loot", _ui.value.isMuted)
        logMsg?.let { (msg, tone) -> addLog(msg, tone) }
    }

    fun cmdEquipBestGear() {
        val swaps = StatsCalc.findBestGearForSlots(s)
        if (swaps.isEmpty()) {
            addLog(tr(lang, "当前已穿戴最优法宝装备。", "Already wearing optimal gear."), "info")
            return
        }
        sound.play("chime", _ui.value.isMuted)
        haptics.tick(_ui.value.isHapticsEnabled)
        val equippedNames = mutableListOf<String>()
        commit { p ->
            var eq = p.equipped
            swaps.forEach { sw ->
                eq = when (sw.slot) {
                    "weapon" -> eq.copy(weapon = sw.itemId)
                    "armor" -> eq.copy(armor = sw.itemId)
                    "accessory" -> eq.copy(accessory = sw.itemId)
                    "ring" -> eq.copy(ring = sw.itemId)
                    else -> eq
                }
                equippedNames.add(I18n.itemName(lang, sw.itemId, sw.itemName))
            }
            val (ea, ed, ehEf) = StatsCalc.computeEquipBonuses(eq, p.equipLv)
            p.copy(equipped = eq, eqAtk = ea, eqDef = ed, eqHp = ehEf.first, eqEff = ehEf.second)
        }
        addFloat(tr(lang, "换装 +${swaps.size}", "Upgraded +${swaps.size}"), 0xFF2E6F5EL)
        addLog(
            tr(lang, "✦ 一键换装：已穿戴 ${equippedNames.joinToString("、")}！", "✦ Equipped best gear: ${equippedNames.joinToString(", ")}!"),
            "success"
        )
    }

    data class BulkSellPreview(val items: List<InvEntry>, val totalQty: Int, val totalStones: Long)

    private fun sellPriceUnit(def: Item): Long = max(1, floor(def.price * 0.5).toInt()).toLong()

    fun previewSellLearnedScrolls(state: GameState = s): BulkSellPreview {
        val list = state.inv.filter { entry ->
            val def = GameData.ITEM_MAP[entry.id] ?: return@filter false
            entry.qty > 0 && when (def.effect) {
                "recipe" -> def.recipeId != null && def.recipeId in state.recipes
                "blueprint" -> def.blueprintId != null && def.blueprintId in state.blueprints
                "hm" -> state.heartMethods.any { it.id == entry.id }
                else -> false
            }
        }
        val totalQty = list.sumOf { it.qty }
        val totalStones = list.sumOf { e -> GameData.ITEM_MAP[e.id]?.let { sellPriceUnit(it) * e.qty } ?: 0L }
        return BulkSellPreview(list, totalQty, totalStones)
    }

    fun previewSellSurplusGear(state: GameState = s): BulkSellPreview {
        val eqIds = ArtifactSets.equippedIds(state.equipped)
        val eqScoreByEffect = mapOf(
            "atk" to StatsCalc.scoreGearItem(state.equipped.weapon, "atk", state.equipLv),
            "def" to StatsCalc.scoreGearItem(state.equipped.armor, "def", state.equipLv),
            "hp" to StatsCalc.scoreGearItem(state.equipped.accessory, "hp", state.equipLv),
            "eff" to StatsCalc.scoreGearItem(state.equipped.ring, "eff", state.equipLv)
        )
        val list = state.inv.filter { entry ->
            val def = GameData.ITEM_MAP[entry.id] ?: return@filter false
            if (entry.qty <= 0 || entry.id in eqIds) return@filter false
            val eqScore = eqScoreByEffect[def.effect] ?: return@filter false
            eqScore >= 0.0 && StatsCalc.scoreGearItem(entry.id, def.effect, state.equipLv) <= eqScore + 1e-6
        }
        val totalQty = list.sumOf { it.qty }
        val totalStones = list.sumOf { e -> GameData.ITEM_MAP[e.id]?.let { sellPriceUnit(it) * e.qty } ?: 0L }
        return BulkSellPreview(list, totalQty, totalStones)
    }

    fun executeBulkSell(entries: List<InvEntry>, labelZh: String, labelEn: String) {
        if (entries.isEmpty()) return
        val eqIds = ArtifactSets.equippedIds(s.equipped)
        var gain = 0L
        var soldQty = 0
        commit { p ->
            var inv = p.inv
            entries.forEach { target ->
                if (target.id in eqIds) return@forEach
                val owned = inv.find { it.id == target.id }?.qty ?: 0
                val qty = min(owned, target.qty)
                val def = GameData.ITEM_MAP[target.id]
                if (qty > 0 && def != null) {
                    inv = removeItemFromInv(inv, target.id, qty)
                    gain += sellPriceUnit(def) * qty
                    soldQty += qty
                }
            }
            p.copy(inv = inv, stones = p.stones + gain, totalStones = p.totalStones + gain)
        }
        if (soldQty > 0) {
            sound.play("loot", _ui.value.isMuted)
            haptics.tick(_ui.value.isHapticsEnabled)
            addFloat("+$gain", 0xFF8F6B2EL)
            addLog(tr(lang, "批量售出${labelZh}共 $soldQty 件，获灵石 +$gain。", "Sold $soldQty $labelEn for +$gain Stones."), "gold")
        }
    }

    fun sellItem(id: String, qty: Int = 1) {
        val def = GameData.ITEM_MAP[id] ?: return
        val owned = countItem(id)
        val isEquipped = id in ArtifactSets.equippedIds(s.equipped)
        val maxSellable = if (isEquipped) max(0, owned - 1) else owned
        val sellQty = min(maxSellable, qty)
        if (sellQty <= 0) {
            if (isEquipped) addLog(tr(lang, "该装备穿戴中，无法出售最后 1 件。", "Cannot sell your last equipped piece."), "info")
            return
        }
        val gain = sellPriceUnit(def) * sellQty
        sound.play("loot", _ui.value.isMuted)
        commit { p -> p.copy(inv = removeItemFromInv(p.inv, id, sellQty), stones = p.stones + gain, totalStones = p.totalStones + gain) }
        addLog(tr(lang, "售出【${def.name}】×$sellQty，获灵石 +$gain。", "Sold ${def.name} ×$sellQty for +$gain Stones."), "gold")
    }

    fun buyShopItem(item: Item) {
        val discount = if (s.activeCompanion == "ziling") 0.9 else 1.0
        val cost = floor(item.price * discount).toLong()
        if (s.stones < cost) { addLog(tr(lang, "灵石不足 ($cost)。", "Need $cost stones."), "danger"); return }
        sound.play("loot", _ui.value.isMuted)
        commit { p -> p.copy(stones = p.stones - cost, inv = addItemToInv(p.inv, item.id, 1)) }
        addLog(tr(lang, "购得【${item.name}】×1 (-$cost 石)。", "Bought ${I18n.itemName(lang, item.id, item.name)} (-$cost)."), "gold")
    }

    fun buyAuctionLot(lot: AuctionLot) {
        if (lot.lotId in s.auctionBoughtIds) return
        if (s.stones < lot.bidPrice) { addLog(tr(lang, "灵石不足！", "Not enough stones!"), "danger"); return }
        sound.play("loot", _ui.value.isMuted)
        commit { p -> p.copy(stones = p.stones - lot.bidPrice, inv = addItemToInv(p.inv, lot.item.id, lot.qty), auctionBoughtIds = p.auctionBoughtIds + lot.lotId) }
        addLog(tr(lang, "拍得【${lot.item.name}】×${lot.qty}！", "Won ${lot.item.name} ×${lot.qty}!"), "gold")
    }

    fun refreshAuction() {
        val fee = 50L
        if (s.stones < fee) { addLog(tr(lang, "刷新拍行需 50 灵石。", "Need 50 stones to refresh."), "danger"); return }
        sound.play("click", _ui.value.isMuted)
        commit { p -> p.copy(stones = p.stones - fee, auctionManualSeedOffset = p.auctionManualSeedOffset + 1) }
    }

    // Cave & Formations
    fun upgradeCave() {
        val next = GameData.CAVE_LEVELS.getOrNull(s.caveLv + 1) ?: return
        if (s.stones < next.cost) { addLog(tr(lang, "灵石不足 (${next.cost})。", "Need ${next.cost} stones."), "danger"); return }
        sound.play("breakthrough", _ui.value.isMuted)
        commit { p -> p.copy(stones = p.stones - next.cost, caveLv = p.caveLv + 1) }
        addLog(tr(lang, "洞府晋升为【${next.name}】！", "Cave upgraded to ${next.name}!"), "success")
    }

    fun toggleFormation(f: Formation) {
        if (f.id in s.activeFormations) {
            sound.play("click", _ui.value.isMuted)
            commit { p -> p.copy(activeFormations = p.activeFormations - f.id) }
            return
        }
        if (s.stones < f.cost || countItem(f.matId) < f.matQty) {
            addLog(tr(lang, "灵石或材料不足！需要 ${f.cost} 石 + ${GameData.ITEM_MAP[f.matId]?.name}×${f.matQty}", "Insufficient stones or materials!"), "danger"); return
        }
        sound.play("breakthrough", _ui.value.isMuted)
        commit { p -> p.copy(stones = p.stones - f.cost, inv = removeItemFromInv(p.inv, f.matId, f.matQty), activeFormations = p.activeFormations + f.id) }
        addLog(tr(lang, "✦ 开启阵法【${f.name}】！", "✦ Activated ${f.name}!"), "dao")
    }

    fun unequipHeartMethod(hm: HeartMethod) {
        commit { p -> p.copy(heartMethods = p.heartMethods.filterNot { it.id == hm.id }, inv = addItemToInv(p.inv, hm.id, 1)) }
    }

    // Save / Backup / Reset
    fun exportSaveCode(): String {
        commit { it.copy(lastBackupAt = System.currentTimeMillis(), lastBackupTurn = it.turn) }
        return I18n.encodeSaveCode(s)
    }

    fun importSaveCode(code: String): Boolean {
        val decoded = I18n.decodeSaveCode(code) ?: return false
        sound.play("breakthrough", _ui.value.isMuted)
        commit { decoded.copy(lastActiveAt = System.currentTimeMillis()) }
        addLog(tr(lang, "存档导入成功！", "Save imported!"), "success")
        return true
    }

    fun resetAllProgress() {
        repo.clearSave()
        val fresh = GameState(spiritualRoot = RootsData.rollSpiritualRoot(0))
        _ui.update {
            it.copy(
                game = fresh,
                activeModal = ActiveModal.NONE,
                activeBattle = null,
                autoBattle = false,
                realmGrid = null,
                tribState = null,
                tournamentBracket = null,
                offlineGains = null,
                activeEncounter = null,
                encounterOutcome = null,
                pendingReforge = null,
                logs = listOf(LogEntry(uid(), "轮回重塑，重踏仙途。", "system"))
            )
        }
    }
}
