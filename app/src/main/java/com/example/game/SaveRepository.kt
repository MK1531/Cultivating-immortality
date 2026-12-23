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
        return if (parsed.spiritualRoot == null) {
            parsed.copy(spiritualRoot = RootsData.rollSpiritualRoot(parsed.reincarnations))
        } else parsed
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
}
