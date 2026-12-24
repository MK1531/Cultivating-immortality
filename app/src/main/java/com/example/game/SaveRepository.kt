package com.example.game

import android.content.Context
import kotlinx.serialization.json.Json

class SaveRepository(context: Context) {
    private val prefs = context.getSharedPreferences("xiuxian_prefs", Context.MODE_PRIVATE)
    private val json = Json { ignoreUnknownKeys = true; encodeDefaults = true }

    fun loadState(): GameState {
        val raw = prefs.getString("xiuxian_save", null)
        val parsed = raw?.let {
            runCatching { json.decodeFromString(GameState.serializer(), it) }.getOrNull()
        } ?: GameState()
        val rooted = if (parsed.spiritualRoot == null) {
            parsed.copy(spiritualRoot = RootsData.rollSpiritualRoot(parsed.reincarnations))
        } else parsed
        return refreshCompanionMeta(rooted)
    }

    // 仅在 ViewModel 初始化读取存档时执行：按默认表刷新仙友静态姓名/设定文本，保留玩家已积累的好感度
    private fun refreshCompanionMeta(state: GameState): GameState {
        val defaultsById = GameData.DEFAULT_RELATIONS.associateBy { it.id }
        val updated = state.relations.map { saved ->
            defaultsById[saved.id]?.copy(favor = saved.favor) ?: saved
        }
        val missing = GameData.DEFAULT_RELATIONS.filter { d -> state.relations.none { it.id == d.id } }
        return state.copy(relations = updated + missing)
    }

    fun saveState(state: GameState) {
        runCatching {
            val stamped = state.copy(lastActiveAt = System.currentTimeMillis())
            val raw = json.encodeToString(GameState.serializer(), stamped)
            prefs.edit().putString("xiuxian_save", raw).apply()
        }
    }

    fun clearSave() {
        prefs.edit().remove("xiuxian_save").apply()
    }

    fun loadLang(): Lang = if (prefs.getString("xiuxian_lang", "zh") == "en") Lang.EN else Lang.ZH

    fun saveLang(lang: Lang) {
        prefs.edit().putString("xiuxian_lang", if (lang == Lang.EN) "en" else "zh").apply()
    }

    fun loadMuted(): Boolean = prefs.getBoolean("xiuxian_muted", false)

    fun saveMuted(muted: Boolean) {
        prefs.edit().putBoolean("xiuxian_muted", muted).apply()
    }

    fun loadDarkMode(): Boolean = prefs.getBoolean("xiuxian_dark_mode", false)

    fun saveDarkMode(dark: Boolean) {
        prefs.edit().putBoolean("xiuxian_dark_mode", dark).apply()
    }

    fun loadHaptics(): Boolean = prefs.getBoolean("xiuxian_haptics", true)

    fun saveHaptics(enabled: Boolean) {
        prefs.edit().putBoolean("xiuxian_haptics", enabled).apply()
    }
}
