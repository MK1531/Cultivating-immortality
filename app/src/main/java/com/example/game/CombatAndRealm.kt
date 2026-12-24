package com.example.game

import kotlin.math.abs
import kotlin.math.floor
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt
import kotlin.random.Random

// Turn-based Combat
data class BattleLogEntry(val text: String, val tone: String) // player, enemy, heal, gold, info

data class ActiveBattle(
    val name: String,
    val isBoss: Boolean,
    val isTower: Boolean = false,
    val towerFloor: Int = 0,
    val zoneIdx: Int = 0,
    val maxHp: Int,
    val hp: Int,
    val atk: Int,
    val def: Int,
    val stoneReward: Long,
    val cultReward: Long,
    val lootId: String? = null,
    val round: Int = 1,
    val shieldTurns: Int = 0,
    val battleLog: List<BattleLogEntry> = emptyList()
)

data class CombatPlayerStats(
    val hp: Int,
    val maxHp: Int,
    val sp: Int,
    val maxSp: Int,
    val atk: Int,
    val def: Int,
    val critChance: Double,
    val dodgeChance: Double,
    val piercePct: Double,
    val lifestealPct: Double,
    val spCostMult: Double,
    val regenPct: Double,
    val spRegenBonus: Double,
    val elemBonus: Double,
    val fireBonus: Double = 0.0,
    val iceBonus: Double = 0.0,
    val thunderBonus: Double = 0.0
)

data class PlayerActionResult(
    val kind: String,
    val nextEnemyHp: Int,
    val nextPlayerHp: Int,
    val nextPlayerSp: Int,
    val nextShieldTurns: Int,
    val damageDealt: Int,
    val healed: Int,
    val spRestored: Int,
    val isCrit: Boolean,
    val spCost: Int
)

data class EnemyTurnResult(
    val dodged: Boolean,
    val damageTaken: Int,
    val shielded: Boolean,
    val nextPlayerHp: Int,
    val nextPlayerSp: Int,
    val nextShieldTurns: Int,
    val passiveHeal: Int
)

object CombatSystem {
    fun basicAttack(p: CombatPlayerStats, enemyHp: Int, enemyDef: Int, shieldTurns: Int): PlayerActionResult {
        val effDef = enemyDef * max(0.2, 1.0 - p.piercePct / 100.0)
        val isCrit = Random.nextDouble() < p.critChance
        val raw = max(4.0, p.atk - effDef * 0.35)
        val dmg = floor(raw * (if (isCrit) 1.55 else 1.0) * (0.92 + Random.nextDouble() * 0.16)).toInt()
        val healed = if (p.lifestealPct > 0) max(1, floor(dmg * (p.lifestealPct / 100.0)).toInt()) else 0
        val spGain = min(p.maxSp - p.sp, 8).coerceAtLeast(0)
        return PlayerActionResult("basic", max(0, enemyHp - dmg), min(p.maxHp, p.hp + healed), min(p.maxSp, p.sp + 8), shieldTurns, dmg, healed, spGain, isCrit, 0)
    }

    fun useSkill(p: CombatPlayerStats, sk: Skill, skLv: Int, enemyHp: Int, enemyDef: Int, shieldTurns: Int): PlayerActionResult? {
        val cost = max(1, floor(sk.spCost * p.spCostMult).toInt())
        if (p.sp < cost) return null
        val lvMult = 1.0 + (max(1, skLv) - 1) * 0.18
        val baseSp = p.sp - cost
        sk.healPct?.let {
            val h = floor(p.maxHp * it * lvMult).toInt()
            return PlayerActionResult("heal", enemyHp, min(p.maxHp, p.hp + h), baseSp, shieldTurns, 0, h, 0, false, cost)
        }
        if (sk.shield) {
            return PlayerActionResult("shield", enemyHp, p.hp, baseSp, 2 + if (skLv >= 4) 1 else 0, 0, 0, 0, false, cost)
        }
        sk.trueDmg?.let { td ->
            val crit = Random.nextDouble() < p.critChance
            val dmg = floor((td * lvMult + p.atk * 0.9) * if (crit) 1.45 else 1.0).toInt()
            val totalDrain = (sk.drainPct ?: 0.0) + p.lifestealPct / 100.0
            val healed = if (totalDrain > 0) max(1, floor(dmg * totalDrain).toInt()) else 0
            return PlayerActionResult("trueDmg", max(0, enemyHp - dmg), min(p.maxHp, p.hp + healed), baseSp, shieldTurns, dmg, healed, 0, crit, cost)
        }
        val effDef = enemyDef * max(0.2, 1.0 - p.piercePct / 100.0)
        val crit = Random.nextDouble() < p.critChance
        val skElemBonus = when (sk.id) {
            "fire" -> p.fireBonus
            "ice" -> p.iceBonus
            "thunder" -> p.thunderBonus
            else -> 0.0
        }
        val raw = max(6.0, p.atk * (sk.dmgMult ?: 1.4) * lvMult * (1.0 + skElemBonus) - effDef * 0.25)
        val dmg = floor(raw * (if (crit) 1.5 else 1.0) * (0.94 + Random.nextDouble() * 0.14)).toInt()
        val totalDrain = (sk.drainPct ?: 0.0) + p.lifestealPct / 100.0
        val healed = if (totalDrain > 0) max(1, floor(dmg * totalDrain).toInt()) else 0
        return PlayerActionResult("skill", max(0, enemyHp - dmg), min(p.maxHp, p.hp + healed), baseSp, shieldTurns, dmg, healed, 0, crit, cost)
    }

    fun enemyTurn(p: CombatPlayerStats, curHp: Int, curSp: Int, enemyAtk: Int, isBoss: Boolean, shieldTurns: Int): EnemyTurnResult {
        val dodged = Random.nextDouble() < min(0.45, p.dodgeChance)
        val shielded = shieldTurns > 0
        var dmg = 0
        var nextHp = curHp
        if (!dodged) {
            val raw = max(2.0, enemyAtk * (if (isBoss) 1.15 else 1.0) - p.def * 0.38)
            val mit = if (shielded) floor(raw * 0.55) else floor(raw)
            dmg = max(1, floor(mit * (0.9 + Random.nextDouble() * 0.2)).toInt())
            nextHp = max(0, nextHp - dmg)
        }
        var pHeal = 0
        if (nextHp > 0 && p.regenPct > 0) {
            pHeal = max(1, floor(p.maxHp * p.regenPct).toInt())
            nextHp = min(p.maxHp, nextHp + pHeal)
        }
        val nextSp = if (p.spRegenBonus > 0) min(p.maxSp, curSp + max(1, floor(p.maxSp * p.spRegenBonus * 0.2).toInt())) else curSp
        return EnemyTurnResult(dodged, dmg, shielded, nextHp, nextSp, max(0, shieldTurns - 1), pHeal)
    }
}

// 5x5 Fogged Secret Realm Grid
enum class RealmTileType { EMPTY, START, CHEST, SHRINE, ENEMY, ALTAR, TRAP, STAIRS, BOSS }

data class RealmTile(
    val x: Int,
    val y: Int,
    val type: RealmTileType,
    val revealed: Boolean = false,
    val visited: Boolean = false,
    val cleared: Boolean = false
)

data class RealmGridState(
    val floor: Int,
    val size: Int = 5,
    val playerX: Int = 0,
    val playerY: Int = 4,
    val tiles: List<List<RealmTile>>,
    val haulStones: Long = 0,
    val haulCult: Long = 0,
    val haulItems: List<InvEntry> = emptyList(),
    val statusMessage: String? = null
)

data class TileResolution(
    val nextGrid: RealmGridState,
    val stoneDelta: Long,
    val cultDelta: Long,
    val hpDeltaPct: Double,
    val items: List<InvEntry>,
    val advanceFloor: Boolean,
    val logZh: String,
    val logEn: String,
    val sound: String
)

object SecretRealmSystem {
    private const val SIZE = 5

    fun generateFloor(floor: Int): RealmGridState {
        val grid = MutableList(SIZE) { y -> MutableList(SIZE) { x -> RealmTile(x, y, RealmTileType.EMPTY) } }
        val sx = 0; val sy = SIZE - 1
        grid[sy][sx] = RealmTile(sx, sy, RealmTileType.START, revealed = true, visited = true, cleared = true)
        val pool = mutableListOf<Pair<Int, Int>>()
        for (y in 0 until SIZE) for (x in 0 until SIZE) if (!(x == sx && y == sy)) pool.add(x to y)
        fun pick(farOnly: Boolean = false): Pair<Int, Int> {
            val cands = if (farOnly) pool.filter { abs(it.first - sx) + abs(it.second - sy) >= 4 } else pool
            val list = if (cands.isNotEmpty()) cands else pool
            val chosen = list.random()
            pool.remove(chosen)
            return chosen
        }
        val exit = pick(true)
        grid[exit.second][exit.first] = grid[exit.second][exit.first].copy(type = if (floor % 3 == 0) RealmTileType.BOSS else RealmTileType.STAIRS)
        repeat(3) { val c = pick(); grid[c.second][c.first] = grid[c.second][c.first].copy(type = RealmTileType.CHEST) }
        repeat(min(7, 4 + floor / 2)) { val c = pick(); grid[c.second][c.first] = grid[c.second][c.first].copy(type = RealmTileType.ENEMY) }
        val sh = pick(); grid[sh.second][sh.first] = grid[sh.second][sh.first].copy(type = RealmTileType.SHRINE)
        val al = pick(); grid[al.second][al.first] = grid[al.second][al.first].copy(type = RealmTileType.ALTAR)
        repeat(min(3, 1 + floor / 3)) { val c = pick(); grid[c.second][c.first] = grid[c.second][c.first].copy(type = RealmTileType.TRAP) }
        val revealed = revealAround(grid, sx, sy)
        return RealmGridState(floor, SIZE, sx, sy, revealed)
    }

    private fun revealAround(grid: List<List<RealmTile>>, cx: Int, cy: Int): List<List<RealmTile>> =
        grid.mapIndexed { y, row ->
            row.mapIndexed { x, t ->
                if (abs(x - cx) + abs(y - cy) <= 1) t.copy(revealed = true) else t
            }
        }

    fun isAdjacent(g: RealmGridState, tx: Int, ty: Int): Boolean = abs(g.playerX - tx) + abs(g.playerY - ty) == 1

    fun step(g: RealmGridState, tx: Int, ty: Int, realmLv: Int): TileResolution? {
        if (!isAdjacent(g, tx, ty) || tx !in 0 until g.size || ty !in 0 until g.size) return null
        val mut = g.tiles.map { it.toMutableList() }.toMutableList()
        var cell = mut[ty][tx].copy(visited = true, revealed = true)
        val scale = 1.0 + realmLv * 0.25 + g.floor * 0.35
        var stone = 0L; var cult = 0L; var hpPct = 0.0; var advance = false
        val items = mutableListOf<InvEntry>()
        val haul = g.haulItems.toMutableList()
        fun addItem(id: String, qty: Int) {
            items.add(InvEntry(id, qty))
            val idx = haul.indexOfFirst { it.id == id }
            if (idx >= 0) haul[idx] = haul[idx].copy(qty = haul[idx].qty + qty) else haul.add(InvEntry(id, qty))
        }
        var logZh = "此处静谧无声，唯有苔痕斑驳。"
        var logEn = "Quiet stone floor covered in faint moss."
        var sound = "click"

        if (!cell.cleared) {
            when (cell.type) {
                RealmTileType.CHEST -> {
                    cell = cell.copy(cleared = true)
                    stone = ((80 + Random.nextDouble() * 90) * scale).roundToInt().toLong()
                    val ore = (if (g.floor >= 4) listOf("ore_flame_gold", "ore_void_jade", "ore_star_silver") else listOf("ore_cold_iron", "ore_star_silver", "herb_adv")).random()
                    addItem(ore, 1)
                    logZh = "开启古匣！获灵石 +$stone 与珍材 ×1。"
                    logEn = "Opened relic chest! +$stone Stones and rare material ×1."
                    sound = "loot"
                }
                RealmTileType.SHRINE -> {
                    cell = cell.copy(cleared = true)
                    hpPct = 0.28
                    cult = ((50 + Random.nextDouble() * 40) * scale).roundToInt().toLong()
                    logZh = "拜谒清灵泉碑，气血恢复 +28%，修为 +$cult。"
                    logEn = "Rested at Spirit Shrine (+28% HP, +$cult Cult)."
                    sound = "loot"
                }
                RealmTileType.ALTAR -> {
                    cell = cell.copy(cleared = true)
                    if (Random.nextDouble() < 0.65) {
                        cult = ((110 + Random.nextDouble() * 90) * scale).roundToInt().toLong()
                        stone = (70 * scale).roundToInt().toLong()
                        addItem("pill_enlight", 1)
                        logZh = "古祭坛回应祈念！悟道丹 ×1、修为 +$cult、灵石 +$stone。"
                        logEn = "Altar blesses you (+1 Enlightenment Pill, +$cult Cult, +$stone Stones)."
                        sound = "breakthrough"
                    } else {
                        hpPct = -0.14
                        cult = (65 * scale).roundToInt().toLong()
                        logZh = "祭坛煞气微侵（HP -14%），仍参悟修为 +$cult。"
                        logEn = "Altar backlash (-14% HP), yet gained +$cult Cult."
                        sound = "fail"
                    }
                }
                RealmTileType.TRAP -> {
                    cell = cell.copy(cleared = true)
                    hpPct = -0.12
                    logZh = "误触残破禁制！气血受损 -12%。"
                    logEn = "Triggered ward trap (-12% HP)."
                    sound = "fail"
                }
                RealmTileType.ENEMY -> {
                    cell = cell.copy(cleared = true)
                    hpPct = -0.10
                    stone = ((55 + Random.nextDouble() * 60) * scale).roundToInt().toLong()
                    cult = ((60 + Random.nextDouble() * 50) * scale).roundToInt().toLong()
                    if (Random.nextDouble() < 0.45) addItem("herb", 2)
                    logZh = "斩落守卫妖傀！微损气血 -10%，获灵石 +$stone、修为 +$cult。"
                    logEn = "Defeated guardian (-10% HP, +$stone Stones, +$cult Cult)."
                    sound = "battle"
                }
                RealmTileType.BOSS -> {
                    cell = cell.copy(cleared = true)
                    hpPct = -0.18
                    stone = (180 * scale).roundToInt().toLong()
                    cult = (220 * scale).roundToInt().toLong()
                    addItem(if (g.floor >= 3) "ore_flame_gold" else "ore_star_silver", 1)
                    addItem("pill_realm", 1)
                    advance = true
                    logZh = "击败第 ${g.floor} 层镇殿兽王！破境丹 ×1、灵石 +$stone，通往下一层！"
                    logEn = "Slayed Floor ${g.floor} Boss! +1 Breakthrough Pill, +$stone Stones!"
                    sound = "breakthrough"
                }
                RealmTileType.STAIRS -> {
                    advance = true
                    stone = (45 * scale).roundToInt().toLong()
                    logZh = "踏入传送石阵，进入秘境第 ${g.floor + 1} 层（灵石 +$stone）。"
                    logEn = "Entered portal to Floor ${g.floor + 1} (+$stone Stones)."
                    sound = "breakthrough"
                }
                else -> {}
            }
        } else if (cell.type == RealmTileType.STAIRS) {
            advance = true
            logZh = "前往秘境第 ${g.floor + 1} 层。"
            logEn = "Descending to Floor ${g.floor + 1}."
        }
        mut[ty][tx] = cell
        val finalTiles = revealAround(mut, tx, ty)
        val next = g.copy(playerX = tx, playerY = ty, tiles = finalTiles, haulStones = g.haulStones + stone, haulCult = g.haulCult + cult, haulItems = haul, statusMessage = logZh)
        return TileResolution(next, stone, cult, hpPct, items, advance, logZh, logEn, sound)
    }
}

// Tribulation Waves & Omens
enum class TribulationMode { ENDURE, SHIELD, TEMPER, PILL }

data class TribulationOmenChoice(
    val id: String, val labelZh: String, val labelEn: String, val tagZh: String, val tagEn: String,
    val hpDeltaPct: Double, val mitigationDelta: Int, val stones: Long, val bone: Int, val wit: Int, val karma: Int,
    val oreId: String? = null, val outcomeZh: String, val outcomeEn: String
)

data class TribulationOmen(val id: String, val titleZh: String, val titleEn: String, val descZh: String, val descEn: String, val choices: List<TribulationOmenChoice>)

data class ActiveTribulationState(
    val targetRealm: Int, val wave: Int, val totalWaves: Int, val mitigationTurns: Int,
    val waveLog: List<String>, val activeOmen: TribulationOmen? = null,
    val bonusBone: Int = 0, val bonusWit: Int = 0, val bonusStones: Long = 0, val bonusKarma: Int = 0, val temperedWaves: Int = 0
)

data class TribWaveResult(val damage: Int, val nextMitigation: Int, val healPct: Double, val spCost: Int, val boneGain: Int, val witGain: Int, val stoneBonus: Long)

object TribulationSystem {
    private val OMENS = listOf(
        TribulationOmen(
            "omen_crystal", "天劫异象 · 雷髓晶现", "Omen · Thunder Marrow Crystal",
            "雷云裂缝中凝出一枚赤紫雷髓晶，稍纵即逝。伸手夺取恐引来余波反噬。", "A violet thunder crystal gleams inside the rift—reaching for it risks backlash.",
            listOf(
                TribulationOmenChoice("grab", "冒死夺晶", "Seize Crystal", "高风险高收益", "High Risk", -0.18, 0, 260, 1, 0, 0, "ore_star_silver", "电弧灼伤手臂，却成功握住雷髓晶！根骨+1、星辰银×1、灵石+260。", "Claimed crystal: +1 Bone, Star Silver×1, +260 Stones."),
                TribulationOmenChoice("steady", "凝神守元", "Hold Steady", "稳妥护体", "Safe", 0.12, 1, 0, 0, 1, 0, null, "稳固丹田，气血微复且获 1 回合减伤，悟性+1。", "Recovered HP, gained 1 ward turn, +1 Wit.")
            )
        ),
        TribulationOmen(
            "omen_demon", "天劫异象 · 心魔问难", "Omen · Heart Demon Mirage",
            "劫雷化作往昔执念低语，若能正面斩妄，道心与功德皆将跃升。", "The storm whispers old regrets. Facing them tests body and karma.",
            listOf(
                TribulationOmenChoice("confront", "迎雷斩妄", "Shatter Mirage", "增益功德", "Karma +1", -0.12, 0, 120, 0, 2, 1, null, "一念辟开虚妄，虽震伤气血，却获功德+1、悟性+2！", "Shattered illusion: +1 Karma, +2 Wit, +120 Stones."),
                TribulationOmenChoice("dissolve", "吐纳化念", "Dissolve Calmly", "回气稳心", "Recover", 0.16, 1, 60, 0, 0, 0, null, "以静制动令心魔自散，气血回复并凝聚护体雷罩。", "Calm breath restored HP and reinforced ward.")
            )
        )
    )

    fun pickOmen(wave: Int): TribulationOmen? = if (wave >= 1 && Random.nextDouble() <= 0.65) OMENS.random() else null

    fun calcWaveDamage(maxHp: Int, def: Int, wave: Int, twBonus: Double, mode: TribulationMode, mitTurns: Int): TribWaveResult {
        var mult = 1.0; var nextMit = mitTurns; var heal = 0.0; var sp = 0; var bone = 0; var wit = 0; var stones = 0L
        when (mode) {
            TribulationMode.SHIELD -> { sp = 20; nextMit = max(nextMit, 1); mult = 0.5 }
            TribulationMode.PILL -> { heal = 0.28; mult = 0.35 }
            TribulationMode.TEMPER -> { mult = 1.25; bone = 1; wit = if (Random.nextDouble() < 0.45) 1 else 0; stones = (90 + wave * 40).toLong() }
            TribulationMode.ENDURE -> if (nextMit > 0) { mult = 0.65; nextMit-- }
        }
        val baseBolt = maxHp * (0.20 + wave * 0.06)
        val mit = max(0.28, 1.0 - min(0.45, def / (def + 260.0)) - twBonus * 2.0)
        val dmg = max(8, floor(baseBolt * mit * mult * (0.9 + Random.nextDouble() * 0.2)).toInt())
        return TribWaveResult(dmg, nextMit, heal, sp, bone, wit, stones)
    }
}

// Sect Tournament & Seasonal Decrees
enum class TournamentStance { GUARD, BALANCED, FIERCE }
data class TournamentFighter(val id: String, val nameZh: String, val nameEn: String, val power: Int, val isPlayer: Boolean = false)
data class TournamentMatch(val a: TournamentFighter, val b: TournamentFighter, val winnerId: String? = null)
data class TournamentBracket(val round: Int, val rounds: List<List<TournamentMatch>>, val playerAlive: Boolean, val placement: String? = null, val lastLogZh: String? = null, val lastLogEn: String? = null)
data class SeasonalDecree(val id: String, val metric: String, val titleZh: String, val titleEn: String, val target: Int, val stones: Long, val contribute: Int, val itemId: String? = null)

object SectSystems {
    private val RIVALS = listOf("林清羽" to "Lin Qingyu", "顾沉渊" to "Gu Chenyuan", "苏映雪" to "Su Yingxue", "沈孤舟" to "Shen Guzhou", "陆鸣霄" to "Lu Mingxiao", "叶疏影" to "Ye Shuying", "季云舟" to "Ji Yunzhou")

    fun createBracket(playerPower: Int): TournamentBracket {
        val p = TournamentFighter("player", "本尊", "You", max(10, playerPower), true)
        val scales = listOf(0.68, 0.78, 0.86, 0.94, 1.02, 1.08, 1.15)
        val rivals = RIVALS.mapIndexed { i, r ->
            TournamentFighter("rival_$i", r.first, r.second, max(8, (p.power * scales[i] * (0.94 + Random.nextDouble() * 0.12)).roundToInt()))
        }.shuffled()
        val qf = listOf(TournamentMatch(p, rivals[0]), TournamentMatch(rivals[1], rivals[2]), TournamentMatch(rivals[3], rivals[4]), TournamentMatch(rivals[5], rivals[6]))
        return TournamentBracket(0, listOf(qf), true)
    }

    fun resolveRound(b: TournamentBracket, stance: TournamentStance): TournamentBracket {
        if (b.round >= 3 || !b.playerAlive) return b
        val mult = when (stance) { TournamentStance.FIERCE -> 1.14; TournamentStance.GUARD -> 0.96; TournamentStance.BALANCED -> 1.04 }
        val varSpan = when (stance) { TournamentStance.FIERCE -> 0.24; TournamentStance.GUARD -> 0.08; TournamentStance.BALANCED -> 0.14 }
        val winners = mutableListOf<TournamentFighter>()
        var playerWon = false; var logZh = ""; var logEn = ""
        val resolved = b.rounds[b.round].map { m ->
            val aR = m.a.power * (if (m.a.isPlayer) mult else 1.0) * (1 - varSpan / 2 + Random.nextDouble() * varSpan)
            val bR = m.b.power * (if (m.b.isPlayer) mult else 1.0) * (1 - varSpan / 2 + Random.nextDouble() * varSpan)
            val win = if (aR >= bR) m.a else m.b
            winners.add(win)
            if (m.a.isPlayer || m.b.isPlayer) {
                val opp = if (m.a.isPlayer) m.b else m.a
                playerWon = win.isPlayer
                val stanceName = when (stance) { TournamentStance.FIERCE -> "搏命"; TournamentStance.GUARD -> "稳守"; TournamentStance.BALANCED -> "均衡" }
                logZh = if (playerWon) "你以「$stanceName」势击败【${opp.nameZh}】，晋级下一轮！" else "惜败于【${opp.nameZh}】，止步本届大比。"
                logEn = if (playerWon) "Defeated ${opp.nameEn} — advancing!" else "Fell to ${opp.nameEn}."
            }
            m.copy(winnerId = win.id)
        }
        val nextRounds = b.rounds.take(b.round) + listOf(resolved)
        if (!playerWon) {
            val pl = when (b.round) { 0 -> "top8"; 1 -> "top4"; else -> "runner_up" }
            return TournamentBracket(3, nextRounds, false, pl, logZh, logEn)
        }
        if (b.round == 2) {
            return TournamentBracket(3, nextRounds, true, "champion", "✦ 问鼎宗门大比魁首！威震八方！", "✦ Claimed Tournament Champion!")
        }
        val next = winners.chunked(2).map { TournamentMatch(it[0], it[1]) }
        return TournamentBracket(b.round + 1, nextRounds + listOf(next), true, null, logZh, logEn)
    }

    data class TourReward(val stones: Long, val contribute: Int, val karma: Int, val oreId: String?)
    fun getTournamentReward(placement: String?, realmLv: Int): TourReward {
        val m = 1.0 + realmLv * 0.25
        return when (placement) {
            "champion" -> TourReward((900 * m).roundToInt().toLong(), 180, 1, "ore_star_silver")
            "runner_up" -> TourReward((520 * m).roundToInt().toLong(), 110, 0, "ore_cold_iron")
            "top4" -> TourReward((300 * m).roundToInt().toLong(), 65, 0, null)
            else -> TourReward((140 * m).roundToInt().toLong(), 30, 0, null)
        }
    }

    private val TEMPLATES = listOf(
        SeasonalDecree("", "battle", "清剿山外妖兽", "Clear Outer Beasts", 3, 240, 45, "ore_cold_iron"),
        SeasonalDecree("", "alchemy", "奉交炉火新丹", "Deliver Fresh Elixirs", 2, 200, 40, "herb_adv"),
        SeasonalDecree("", "forge", "协助内堂铸兵", "Assist Inner Forge", 1, 280, 55, "stone_up"),
        SeasonalDecree("", "meditate", "晨课纳灵勤修", "Daily Qi Discipline", 8, 180, 35, "pill_basic"),
        SeasonalDecree("", "roguelike", "深入秘境拓图", "Chart Secret Sanctum", 1, 340, 65, "ore_star_silver")
    )

    fun getSeasonalDecrees(year: Int, season: Int): List<SeasonalDecree> {
        val seed = abs(year * 17 + season * 31)
        return (0 until 3).map { i ->
            val t = TEMPLATES[(seed + i * 2) % TEMPLATES.size]
            t.copy(id = "decree_${year}_${season}_${t.metric}")
        }
    }

    fun decreeSeasonKey(s: GameState): String = "${s.year}_${s.season}"

    fun decreeProgress(s: GameState, d: SeasonalDecree): Int =
        if (s.decreeSeasonKey == decreeSeasonKey(s)) (s.decreeProgress[d.metric] ?: 0) else 0

    fun isDecreeClaimed(s: GameState, d: SeasonalDecree): Boolean =
        s.decreeSeasonKey == decreeSeasonKey(s) && d.id in s.decreeClaimed

    fun getClaimableDecrees(s: GameState): List<SeasonalDecree> =
        getSeasonalDecrees(s.year, s.season).filter { d ->
            decreeProgress(s, d) >= d.target && !isDecreeClaimed(s, d)
        }
}
