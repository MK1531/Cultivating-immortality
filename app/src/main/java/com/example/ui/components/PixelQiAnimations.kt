package com.example.ui.components

import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.DrawScope
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.roundToInt
import kotlin.math.sin

internal const val PIXEL_GRID_W = 52
internal const val PIXEL_GRID_H = 26

internal class PixelPen(
    private val scope: DrawScope,
    private val cellW: Float,
    private val cellH: Float
) {
    fun px(x: Int, y: Int, w: Int = 1, h: Int = 1, color: Color) {
        if (w <= 0 || h <= 0) return
        if (x + w <= 0 || x >= PIXEL_GRID_W || y + h <= 0 || y >= PIXEL_GRID_H) return
        scope.drawRect(
            color = color,
            topLeft = Offset(x * cellW, y * cellH),
            size = Size(w * cellW + 0.6f, h * cellH + 0.6f)
        )
    }

    fun dot(x: Float, y: Float, color: Color, w: Int = 1, h: Int = 1) {
        px(x.roundToInt(), y.roundToInt(), w, h, color)
    }
}

/**
 * Returns the live Xianxia phase label for the 3 cultivation animation states.
 */
internal fun cultivationPhaseLabel(state: CultivatorPixelState, frame16: Int, isZh: Boolean): String? =
    when (state) {
        CultivatorPixelState.MEDITATE -> when {
            frame16 < 5 -> if (isZh) "结印" else "Seal"
            frame16 < 11 -> if (isZh) "敛神" else "Still"
            else -> if (isZh) "入定" else "Calm"
        }
        CultivatorPixelState.BREATHE -> when {
            frame16 < 6 -> if (isZh) "吸气" else "Inhale"
            frame16 < 9 -> if (isZh) "蓄气" else "Hold"
            else -> if (isZh) "呼气" else "Exhale"
        }
        CultivatorPixelState.CIRCULATE -> when {
            frame16 < 4 -> if (isZh) "督脉上行" else "Du Rise"
            frame16 < 8 -> if (isZh) "百会贯通" else "Crown"
            frame16 < 12 -> if (isZh) "任脉归元" else "Ren Flow"
            else -> if (isZh) "丹田凝气" else "Core"
        }
        else -> null
    }

/**
 * Rear layer drawn BEHIND the pixel cultivator sprite for 打坐 / 吐纳 / 周天运转.
 */
internal fun PixelPen.drawQiBackgroundLayer(
    state: CultivatorPixelState,
    frame16: Int,
    cx: Int,
    baseY: Int,
    isDark: Boolean,
    realm: Int
) {
    val jadeCore = if (isDark) Color(0xFF8FF2D4) else Color(0xFF39A68A)
    val jadeMid = if (isDark) Color(0xFF47C7A6) else Color(0xFF287E68)
    val jadeSoft = if (isDark) Color(0xFF2C8F77) else Color(0xFF4A9E89)
    val gold = if (isDark) Color(0xFFF0C969) else Color(0xFFC29032)
    val ivory = if (isDark) Color(0xFFF6FFF9) else Color(0xFFFFFFFF)

    when (state) {
        CultivatorPixelState.MEDITATE -> {
            // Soft expanding cushion ripple ring (ground stillness)
            val rippleStage = frame16 % 8
            val rx = 5 + rippleStage
            if (rippleStage < 6) {
                val a = (1f - rippleStage / 6f) * 0.45f
                px(cx - rx, baseY + 1, 1, 1, jadeMid.copy(alpha = a))
                px(cx + rx, baseY + 1, 1, 1, jadeMid.copy(alpha = a))
                if (rippleStage in 1..4) {
                    px(cx - rx + 2, baseY + 2, (rx - 2) * 2 + 1, 1, jadeSoft.copy(alpha = a * 0.55f))
                }
            }
            // Quiet halo behind torso
            val haloAlpha = 0.08f + sin(frame16 * (PI / 8.0)).toFloat() * 0.05f
            px(cx - 5, baseY - 12, 11, 11, jadeSoft.copy(alpha = haloAlpha.coerceIn(0.05f, 0.16f)))
            px(cx - 4, baseY - 13, 9, 1, jadeMid.copy(alpha = haloAlpha * 1.1f))

            // Gentle descending spirit-qi motes drifting to Baihui crown
            for (i in 0 until 5) {
                val life = (frame16 + i * 3) % 16
                val y = (life * 0.68f).roundToInt() + 1
                val drift = sin((life + i * 2) * 0.55) * (5.5 - life * 0.32)
                val x = cx + drift.roundToInt()
                if (y < baseY - 11) {
                    val col = if (life % 3 == 0) ivory.copy(alpha = 0.72f) else jadeCore.copy(alpha = 0.68f)
                    px(x, y, 1, 1, col)
                }
            }
        }

        CultivatorPixelState.BREATHE -> {
            // Chest expansion aura linked to inhale (0..5), hold (6..8), exhale (9..15)
            val auraR = when {
                frame16 < 6 -> 4 + (frame16 / 2)
                frame16 < 9 -> 7
                else -> 7 - ((frame16 - 9) / 2)
            }
            val auraAlpha = when {
                frame16 < 6 -> 0.10f + frame16 * 0.025f
                frame16 < 9 -> 0.24f
                else -> (0.20f - (frame16 - 9) * 0.022f).coerceAtLeast(0.05f)
            }
            px(cx - auraR, baseY - 10, auraR * 2 + 1, 9, jadeMid.copy(alpha = auraAlpha))
            px(cx - auraR + 1, baseY - 11, auraR * 2 - 1, 1, jadeCore.copy(alpha = auraAlpha * 0.85f))

            // Rhythm pip bar under cushion showing current inhale / hold / exhale phase
            val pipBaseY = baseY + 3
            val filledPips = when {
                frame16 < 6 -> 1 + (frame16 / 2)
                frame16 < 9 -> 4
                else -> (4 - ((frame16 - 8) / 2)).coerceAtLeast(1)
            }
            for (p in 0 until 4) {
                val col = when {
                    p < filledPips && frame16 in 6..8 -> gold
                    p < filledPips -> jadeCore
                    else -> jadeSoft.copy(alpha = 0.28f)
                }
                px(cx - 3 + p * 2, pipBaseY, 1, 1, col)
            }

            // Rear ambient rising mist during exhale
            if (frame16 >= 9) {
                val ex = frame16 - 9
                for (i in 0 until 4) {
                    val mx = cx + (if (i % 2 == 0) -1 else 1) * (5 + ex + i)
                    val my = baseY - 9 - (ex / 2) - (i % 2)
                    val a = (1f - ex / 7f).coerceAtLeast(0.1f) * 0.55f
                    px(mx, my, 2, 1, ivory.copy(alpha = a))
                }
            }
        }

        CultivatorPixelState.CIRCULATE -> {
            // Glowing spiritual formation array (聚灵像素阵) on the courtyard floor
            val pulse = if (frame16 % 4 < 2) 0.52f else 0.34f
            px(cx - 8, baseY + 1, 17, 1, jadeMid.copy(alpha = pulse))
            px(cx - 6, baseY + 2, 13, 1, gold.copy(alpha = pulse * 0.85f))
            px(cx - 10, baseY, 2, 1, gold.copy(alpha = pulse * 0.7f))
            px(cx + 9, baseY, 2, 1, gold.copy(alpha = pulse * 0.7f))

            // Vertical crown enlightenment light beam
            val beamAlpha = if (frame16 in 5..8) 0.16f else 0.08f
            px(cx - 2, 1, 5, baseY - 12, jadeCore.copy(alpha = beamAlpha))
            px(cx - 1, 0, 3, baseY - 12, ivory.copy(alpha = beamAlpha * 0.7f))

            // Outer Da-Zhoutian (大周天) tilted orbit — BACK HALF behind cultivator
            drawOrbitArc(
                frame16 = frame16,
                cx = cx.toFloat(),
                cy = (baseY - 6.5f),
                rx = 11.5f,
                ry = 4.2f,
                drawFrontHalf = false,
                primary = if (realm >= 6) gold else jadeCore,
                secondary = jadeSoft,
                ivory = ivory
            )

            // Inner vertical Ren-Du Meridian dashed track behind back
            val trackA = 0.22f
            for (k in 0 until 12) {
                val ang = k * (2.0 * PI / 12.0)
                val mx = cx + sin(ang) * 5.2
                val my = (baseY - 7.0) + cos(ang) * 7.2
                dot(mx.toFloat(), my.toFloat(), jadeSoft.copy(alpha = trackA))
            }

            // Rising floor qi wisps surrounding the array
            for (i in 0 until 6) {
                val rise = (frame16 + i * 3) % 16
                val x = cx + (if (i % 2 == 0) -1 else 1) * (8 + (i % 3) * 2)
                val y = baseY - rise
                if (y > 2) {
                    val alpha = (1f - rise / 16f) * 0.72f
                    val col = if (i % 3 == 0) gold else jadeCore
                    px(x, y, 1, if (rise % 4 == 0) 2 else 1, col.copy(alpha = alpha))
                }
            }
        }

        else -> Unit
    }
}

/**
 * Foreground layer drawn IN FRONT of the pixel cultivator sprite:
 * mudra sparkles, inhale/exhale qi streams, meridian comets, acupoint flares.
 */
internal fun PixelPen.drawQiForegroundLayer(
    state: CultivatorPixelState,
    frame16: Int,
    cx: Int,
    baseY: Int,
    isDark: Boolean,
    realm: Int
) {
    val jadeCore = if (isDark) Color(0xFF9DF7DF) else Color(0xFF39B596)
    val jadeMid = if (isDark) Color(0xFF47C7A6) else Color(0xFF287E68)
    val gold = if (isDark) Color(0xFFFFDE7A) else Color(0xFFC9962F)
    val ivory = if (isDark) Color(0xFFF9FFFB) else Color(0xFFFFFFFF)
    val mist = if (isDark) Color(0xFFBDEBE0) else Color(0xFFEAF7F3)

    when (state) {
        CultivatorPixelState.MEDITATE -> {
            // Animated mudra hand-seal glow (frames 0..4 lifting/forming, 5..10 steady lotus pulse, 11..15 deep calm)
            val sealY = when {
                frame16 < 2 -> baseY - 3
                frame16 < 4 -> baseY - 4
                else -> baseY - 3
            }
            val glowColor = if (frame16 in 5..10) ivory else jadeCore
            px(cx, sealY, 1, 1, glowColor)
            if (frame16 in 4..12) {
                px(cx - 1, sealY, 1, 1, jadeMid.copy(alpha = 0.72f))
                px(cx + 1, sealY, 1, 1, jadeMid.copy(alpha = 0.72f))
            }
            if (frame16 in 6..9) {
                // Brief peak stillness sparkle at Dantian & forehead (印堂)
                px(cx, sealY - 1, 1, 1, gold.copy(alpha = 0.85f))
                px(cx, baseY - 10, 1, 1, jadeCore.copy(alpha = 0.8f))
            }
            // Twin subtle spiral qi flecks orbiting waist
            val t = frame16 * (2.0 * PI / 16.0)
            for (k in 0..1) {
                val ph = t + k * PI
                if (cos(ph) > -0.1) {
                    val qx = (cx + sin(ph) * 5.2).roundToInt()
                    val qy = (baseY - 4 - ((frame16 + k * 8) % 8)).coerceAtLeast(baseY - 12)
                    px(qx, qy, 1, 1, if (k == 0) jadeCore else gold.copy(alpha = 0.85f))
                }
            }
        }

        CultivatorPixelState.BREATHE -> {
            val noseY = baseY - 8
            val dantianY = baseY - 4
            when {
                // INHALE (frames 0..5): curved qi streams rush inward from left & right edges!
                frame16 < 6 -> {
                    val prog = frame16 / 5f
                    for (side in listOf(-1, 1)) {
                        for (s in 0 until 4) {
                            val local = (prog - s * 0.14f).coerceIn(0f, 1f)
                            val dist = (13f * (1f - local)).roundToInt()
                            val arch = (sin(local * PI) * 2.5f).roundToInt()
                            val sx = cx + side * dist
                            val sy = noseY - 1 + (local * 1f).roundToInt() - arch / 2
                            val col = when (s) {
                                0 -> ivory
                                1 -> jadeCore
                                else -> jadeMid.copy(alpha = 0.72f)
                            }
                            px(sx, sy, 1, 1, col)
                        }
                        // Lower swirling intake ribbon toward chest
                        val chestDist = (10f * (1f - prog)).roundToInt()
                        px(cx + side * chestDist, dantianY + (if (frame16 % 2 == 0) -1 else 0), 2, 1, jadeCore.copy(alpha = 0.75f))
                    }
                    // Growing chest glow
                    if (frame16 >= 3) {
                        px(cx, dantianY, 1, 1, jadeCore)
                    }
                }
                // HOLD (frames 6..8): Dantian diamond blooms bright gold & ivory!
                frame16 < 9 -> {
                    val pulse = frame16 == 7
                    px(cx, dantianY, 1, 1, ivory)
                    px(cx - 1, dantianY, 1, 1, jadeCore)
                    px(cx + 1, dantianY, 1, 1, jadeCore)
                    px(cx, dantianY - 1, 1, 1, jadeCore)
                    px(cx, dantianY + 1, 1, 1, jadeCore)
                    if (pulse) {
                        px(cx - 2, dantianY, 1, 1, gold)
                        px(cx + 2, dantianY, 1, 1, gold)
                        px(cx, dantianY - 2, 1, 1, gold)
                        px(cx, dantianY + 2, 1, 1, gold)
                    }
                    // Subtle forehead focus dot
                    px(cx, baseY - 10, 1, 1, gold.copy(alpha = 0.9f))
                }
                // EXHALE (frames 9..15): pale misty qi billows outward & dissolves upward
                else -> {
                    val ex = frame16 - 9 // 0..6
                    val spread = ex + 1
                    val fade = (1f - ex / 7.5f).coerceAtLeast(0.15f)
                    // Twin drifting breath puffs
                    px(cx - spread, noseY - (ex / 3), if (ex < 4) 2 else 1, 1, mist.copy(alpha = fade))
                    px(cx + spread - 1, noseY - (ex / 3), if (ex < 4) 2 else 1, 1, mist.copy(alpha = fade))
                    // Secondary dissolving upper wisps
                    if (ex >= 1) {
                        px(cx - spread - 1, noseY - 1 - (ex / 2), 1, 1, jadeCore.copy(alpha = fade * 0.85f))
                        px(cx + spread + 1, noseY - 1 - (ex / 2), 1, 1, jadeCore.copy(alpha = fade * 0.85f))
                    }
                    if (ex >= 2) {
                        px(cx - spread + 1, noseY + 1, 1, 1, ivory.copy(alpha = fade * 0.6f))
                        px(cx + spread - 1, noseY + 1, 1, 1, ivory.copy(alpha = fade * 0.6f))
                    }
                }
            }
        }

        CultivatorPixelState.CIRCULATE -> {
            // Outer Da-Zhoutian tilted orbit — FRONT HALF in front of cultivator
            drawOrbitArc(
                frame16 = frame16,
                cx = cx.toFloat(),
                cy = (baseY - 6.5f),
                rx = 11.5f,
                ry = 4.2f,
                drawFrontHalf = true,
                primary = if (realm >= 6) gold else jadeCore,
                secondary = jadeMid,
                ivory = ivory
            )

            // Inner Ren-Du Meridian (任督二脉) chasing comets with pixel tails
            val loopRx = 5.4
            val loopRy = 7.4
            val loopCy = baseY - 7.0
            for (comet in 0 until 2) {
                val baseAngle = (frame16 / 16.0) * 2.0 * PI + comet * PI
                for (tail in 0 until 5) {
                    val a = baseAngle - tail * 0.24
                    val qx = (cx + sin(a) * loopRx).roundToInt()
                    val qy = (loopCy + cos(a) * loopRy).roundToInt()
                    val col = when (tail) {
                        0 -> ivory
                        1 -> if (comet == 0) gold else jadeCore
                        2 -> jadeCore
                        3 -> jadeMid.copy(alpha = 0.72f)
                        else -> jadeMid.copy(alpha = 0.38f)
                    }
                    px(qx, qy, 1, 1, col)
                }
            }

            // Acupoint (穴位) flare bursts synced to comet crossings!
            // Frame 0 / 8 hits Dantian & Baihui
            when (frame16 % 8) {
                0, 1 -> {
                    // Dantian flare (丹田爆发)
                    val fy = baseY - 3
                    px(cx, fy, 1, 1, ivory)
                    px(cx - 1, fy, 1, 1, gold)
                    px(cx + 1, fy, 1, 1, gold)
                    px(cx, fy - 1, 1, 1, jadeCore)
                    px(cx, fy + 1, 1, 1, jadeCore)
                }
                4, 5 -> {
                    // Baihui crown flare (百会贯通)
                    val crownY = baseY - 14
                    px(cx, crownY, 1, 1, ivory)
                    px(cx - 2, crownY, 1, 1, gold)
                    px(cx + 2, crownY, 1, 1, gold)
                    px(cx, crownY - 1, 1, 1, jadeCore)
                }
                2, 3 -> {
                    // Side meridian spark (left palm)
                    px(cx - 5, baseY - 7, 1, 1, gold)
                    px(cx - 6, baseY - 8, 1, 1, jadeCore.copy(alpha = 0.8f))
                }
                6, 7 -> {
                    // Side meridian spark (right palm)
                    px(cx + 5, baseY - 7, 1, 1, gold)
                    px(cx + 6, baseY - 8, 1, 1, jadeCore.copy(alpha = 0.8f))
                }
            }

            // Robe edge fluttering qi sparks
            val flutter = if (frame16 % 2 == 0) 0 else 1
            px(cx - 5 - flutter, baseY - 1, 1, 1, jadeCore.copy(alpha = 0.72f))
            px(cx + 5 + flutter, baseY - 1, 1, 1, gold.copy(alpha = 0.72f))
        }

        else -> Unit
    }
}

private fun PixelPen.drawOrbitArc(
    frame16: Int,
    cx: Float,
    cy: Float,
    rx: Float,
    ry: Float,
    drawFrontHalf: Boolean,
    primary: Color,
    secondary: Color,
    ivory: Color
) {
    // Draw faint dashed orbit ring
    for (i in 0 until 20) {
        if (i % 2 != 0) continue
        val a = i * (2.0 * PI / 20.0)
        val isFront = sin(a) >= 0.0
        if (isFront != drawFrontHalf) continue
        val x = cx + cos(a).toFloat() * rx
        val y = cy + sin(a).toFloat() * ry + cos(a).toFloat() * 1.4f
        dot(x, y, secondary.copy(alpha = if (drawFrontHalf) 0.34f else 0.18f))
    }

    // 3 orbiting qi stars with short tails
    for (orb in 0 until 3) {
        val baseA = (frame16 / 16.0) * 2.0 * PI + orb * (2.0 * PI / 3.0)
        for (t in 0 until 3) {
            val a = baseA - t * 0.22
            val isFront = sin(a) >= 0.0
            if (isFront != drawFrontHalf) continue
            val x = cx + cos(a).toFloat() * rx
            val y = cy + sin(a).toFloat() * ry + cos(a).toFloat() * 1.4f
            val col = when (t) {
                0 -> if (drawFrontHalf) ivory else primary
                1 -> primary.copy(alpha = if (drawFrontHalf) 0.92f else 0.58f)
                else -> secondary.copy(alpha = if (drawFrontHalf) 0.55f else 0.3f)
            }
            dot(x, y, col, w = if (t == 0 && drawFrontHalf) 2 else 1, h = 1)
        }
    }
}
