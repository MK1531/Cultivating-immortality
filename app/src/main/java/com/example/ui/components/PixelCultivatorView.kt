package com.example.ui.components

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.AutoAwesome
import androidx.compose.material.icons.rounded.ExpandLess
import androidx.compose.material.icons.rounded.ExpandMore
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.minimumInteractiveComponentSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.example.game.Lang
import com.example.game.tr
import com.example.ui.theme.InkColors
import com.example.ui.theme.SerifDisplayFamily
import kotlin.math.abs

enum class CultivatorPixelState(
    val labelZh: String,
    val labelEn: String,
    val descZh: String,
    val descEn: String
) {
    IDLE("静坐养神", "Calm", "神完气足，静候吐纳", "Serene and ready to meditate"),
    MEDITATE("打坐入定", "Meditate", "结印敛神，静心入定", "Hands in mudra, mind stilled"),
    BREATHE("吐纳纳灵", "Breathe", "一呼一吸，吞吐天地清气", "Inhale qi, hold, exhale mist"),
    CIRCULATE("周天运转", "Zhoutian", "任督二脉贯通，星轨周流", "Qi orbits Ren & Du meridians"),
    BREAKTHROUGH_READY("灵满待破", "Ready", "气海充盈，可冲击下一境", "Core brimming — ready to ascend"),
    TRIBULATION("雷劫将至", "Tribulation", "劫云压顶，慎护心神", "Storm clouds gather overhead"),
    GATHERING("采药寻芝", "Gathering", "踏入药圃，采摘灵草", "Foraging spirit herbs"),
    MINING("开凿灵脉", "Mining", "挥镐凿石，寻觅灵矿", "Excavating spirit ore"),
    RESTING("安神歇息", "Resting", "闭目养元，恢复气血", "Recovering HP, SP & energy"),
    INJURED("气血亏损", "Injured", "伤势沉重，宜速歇息服丹", "Low HP — rest or use a pill"),
    LOW_QI("灵力枯竭", "Exhausted", "真元或精力不足，稍事调息", "Low SP or energy")
}

private fun stanceToState(stance: String): CultivatorPixelState = when (stance) {
    "breathe" -> CultivatorPixelState.BREATHE
    "circulate" -> CultivatorPixelState.CIRCULATE
    else -> CultivatorPixelState.MEDITATE
}

fun resolveLivePixelState(
    transientAction: String?,
    cultivationStance: String,
    canBreakthrough: Boolean,
    nextIsTribulation: Boolean,
    autoActive: Boolean,
    hpRatio: Float,
    spRatio: Float,
    energy: Int
): CultivatorPixelState = when {
    transientAction == "gather" -> CultivatorPixelState.GATHERING
    transientAction == "mine" -> CultivatorPixelState.MINING
    transientAction == "rest" -> CultivatorPixelState.RESTING
    transientAction == "breathe" -> CultivatorPixelState.BREATHE
    transientAction == "circulate" -> CultivatorPixelState.CIRCULATE
    transientAction == "meditate" -> stanceToState(cultivationStance)
    canBreakthrough && nextIsTribulation -> CultivatorPixelState.TRIBULATION
    canBreakthrough -> CultivatorPixelState.BREAKTHROUGH_READY
    hpRatio < 0.35f -> CultivatorPixelState.INJURED
    spRatio < 0.20f || energy < 15 -> CultivatorPixelState.LOW_QI
    autoActive -> stanceToState(cultivationStance)
    else -> CultivatorPixelState.IDLE
}

@Composable
fun PixelCultivatorCard(
    liveState: CultivatorPixelState,
    activeStance: String,
    realm: Int,
    season: Int,
    hasWeapon: Boolean,
    hasPet: Boolean,
    hasCompanion: Boolean,
    sectId: String?,
    hpRatio: Float,
    spRatio: Float,
    lang: Lang,
    onSelectStance: (String) -> Unit,
    onTapStage: () -> Unit,
    modifier: Modifier = Modifier
) {
    var previewState by remember { mutableStateOf<CultivatorPixelState?>(null) }
    var showAtlas by remember { mutableStateOf(false) }
    val activeState = previewState ?: liveState
    val isDark = InkColors.isDark

    val stateTint = when (activeState) {
        CultivatorPixelState.IDLE -> InkColors.Jade
        CultivatorPixelState.MEDITATE -> InkColors.Jade
        CultivatorPixelState.BREATHE -> InkColors.Teal
        CultivatorPixelState.CIRCULATE -> InkColors.Bronze
        CultivatorPixelState.BREAKTHROUGH_READY -> InkColors.Bronze
        CultivatorPixelState.TRIBULATION -> InkColors.Seal
        CultivatorPixelState.GATHERING -> InkColors.JadeDark
        CultivatorPixelState.MINING -> InkColors.BronzeDark
        CultivatorPixelState.RESTING -> InkColors.Teal
        CultivatorPixelState.INJURED -> InkColors.Seal
        CultivatorPixelState.LOW_QI -> InkColors.Sky
    }

    val robeColor = remember(sectId, isDark) {
        when (sectId) {
            "sword" -> if (isDark) Color(0xFF4F7D96) else Color(0xFF2B5B75)
            "dan" -> if (isDark) Color(0xFF3E8E78) else Color(0xFF246958)
            "demon" -> if (isDark) Color(0xFF9C463B) else Color(0xFF7A2D23)
            "beast" -> if (isDark) Color(0xFF9B7436) else Color(0xFF7D5920)
            "buddha" -> if (isDark) Color(0xFFC49945) else Color(0xFF9E7022)
            else -> if (isDark) Color(0xFF4C8073) else Color(0xFF2E5C52)
        }
    }

    val sashColor = remember(sectId, isDark) {
        when (sectId) {
            "demon" -> Color(0xFFD99B43)
            "buddha" -> Color(0xFFB53B2B)
            else -> if (isDark) Color(0xFFC99B45) else Color(0xFFA87B2D)
        }
    }

    // 16 discrete retro frames per 2.4s loop (~6.7 fps stepped pixel-art cadence)
    val inf = rememberInfiniteTransition(label = "pixel_cultivator")
    val animPhase by inf.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 2400, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "pixel_phase"
    )
    val frame16 = ((animPhase * 16f).toInt()) % 16
    val frame8 = frame16 / 2

    val phaseText = cultivationPhaseLabel(activeState, frame16, lang == Lang.ZH)

    val cardBorder = when (activeState) {
        CultivatorPixelState.TRIBULATION, CultivatorPixelState.INJURED -> InkColors.Seal.copy(alpha = 0.6f)
        CultivatorPixelState.BREAKTHROUGH_READY, CultivatorPixelState.CIRCULATE -> InkColors.Bronze.copy(alpha = 0.72f)
        else -> InkColors.BorderStrong
    }

    InkCard(
        withCorners = true,
        borderColor = cardBorder,
        contentPadding = PaddingValues(12.dp),
        modifier = modifier.testTag("pixel_cultivator_card")
    ) {
        // Header Row
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                Icon(
                    imageVector = Icons.Rounded.AutoAwesome,
                    contentDescription = null,
                    tint = stateTint,
                    modifier = Modifier.size(16.dp)
                )
                Text(
                    text = tr(lang, "灵台观相", "Pixel Sanctum"),
                    style = MaterialTheme.typography.titleSmall.copy(
                        fontFamily = SerifDisplayFamily,
                        fontWeight = FontWeight.Bold
                    ),
                    color = InkColors.InkStrong
                )
                InkBadge(
                    text = if (previewState != null) {
                        tr(lang, "预览·${activeState.labelZh}", "Preview·${activeState.labelEn}")
                    } else {
                        tr(lang, activeState.labelZh, activeState.labelEn)
                    },
                    containerColor = stateTint.copy(alpha = 0.14f),
                    contentColor = stateTint,
                    borderColor = stateTint.copy(alpha = 0.42f)
                )
            }

            Surface(
                shape = RoundedCornerShape(8.dp),
                color = InkColors.ParchmentChip,
                border = BorderStroke(0.8.dp, InkColors.BorderSoft),
                modifier = Modifier
                    .minimumInteractiveComponentSize()
                    .clip(RoundedCornerShape(8.dp))
                    .testTag("pixel_state_atlas_btn")
                    .clickable { showAtlas = !showAtlas }
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(2.dp)
                ) {
                    Text(
                        text = tr(lang, if (showAtlas) "收起" else "观相", if (showAtlas) "Hide" else "States"),
                        style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.SemiBold),
                        color = InkColors.InkSecondary
                    )
                    Icon(
                        imageVector = if (showAtlas) Icons.Rounded.ExpandLess else Icons.Rounded.ExpandMore,
                        contentDescription = tr(lang, "切换状态图鉴", "Toggle state gallery"),
                        tint = InkColors.InkSecondary,
                        modifier = Modifier.size(14.dp)
                    )
                }
            }
        }

        Spacer(Modifier.height(6.dp))

        // Pixel Art Stage (52 x 26 logical grid)
        val skyTop = if (isDark) {
            if (activeState == CultivatorPixelState.TRIBULATION) Color(0xFF14111D) else Color(0xFF1B1B26)
        } else {
            if (activeState == CultivatorPixelState.TRIBULATION) Color(0xFF454957) else Color(0xFFE1EAE4)
        }
        val skyBottom = if (isDark) {
            if (activeState == CultivatorPixelState.TRIBULATION) Color(0xFF241D2E) else Color(0xFF26231D)
        } else {
            if (activeState == CultivatorPixelState.TRIBULATION) Color(0xFF6B6572) else Color(0xFFF3EBDA)
        }
        val ridgeFar = if (isDark) Color(0xFF2A2830) else if (activeState == CultivatorPixelState.TRIBULATION) Color(0xFF565564) else Color(0xFFC2CEC8)
        val ridgeNear = if (isDark) Color(0xFF332D27) else if (activeState == CultivatorPixelState.TRIBULATION) Color(0xFF4B4955) else Color(0xFFAAB7AE)
        val groundColor = if (isDark) Color(0xFF2B241D) else Color(0xFFD5C8B0)
        val groundTop = if (isDark) Color(0xFF473B2E) else Color(0xFFBFA988)

        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(144.dp)
                .clip(RoundedCornerShape(10.dp))
                .background(skyTop)
                .testTag("pixel_cultivator_stage")
                .clickable(onClick = {
                    if (previewState != null) {
                        previewState = null
                    } else {
                        onTapStage()
                    }
                })
        ) {
            Canvas(modifier = Modifier.fillMaxSize()) {
                drawPixelSanctuary(
                    state = activeState,
                    frame8 = frame8,
                    frame16 = frame16,
                    realm = realm,
                    season = season,
                    isDark = isDark,
                    hasWeapon = hasWeapon,
                    hasPet = hasPet,
                    hasCompanion = hasCompanion,
                    skyTop = skyTop,
                    skyBottom = skyBottom,
                    ridgeFar = ridgeFar,
                    ridgeNear = ridgeNear,
                    groundColor = groundColor,
                    groundTop = groundTop,
                    robeColor = robeColor,
                    sashColor = sashColor,
                    stateTint = stateTint
                )
            }
        }

        Spacer(Modifier.height(6.dp))

        // Caption + live phase & mini vitals readout
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(6.dp),
                modifier = Modifier.weight(1f)
            ) {
                if (phaseText != null) {
                    InkBadge(
                        text = phaseText,
                        containerColor = stateTint.copy(alpha = 0.16f),
                        contentColor = stateTint,
                        borderColor = stateTint.copy(alpha = 0.45f)
                    )
                }
                Text(
                    text = tr(lang, activeState.descZh, activeState.descEn),
                    style = MaterialTheme.typography.bodySmall,
                    color = InkColors.InkMuted
                )
            }
            Text(
                text = if (previewState != null) {
                    tr(lang, "点画布回实时", "Tap to return")
                } else {
                    tr(
                        lang,
                        "血${(hpRatio * 100).toInt()}%·灵${(spRatio * 100).toInt()}%",
                        "HP ${(hpRatio * 100).toInt()}%·SP ${(spRatio * 100).toInt()}%"
                    )
                },
                style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Medium),
                color = if (activeState == CultivatorPixelState.INJURED) InkColors.SealText else InkColors.InkFaint
            )
        }

        Spacer(Modifier.height(8.dp))

        // Compact 3-mode Cultivation Stance Switcher (打坐 / 吐纳 / 周天运转)
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            val stances = listOf(
                Triple("meditate", tr(lang, "打坐入定", "Meditate"), InkColors.Jade),
                Triple("breathe", tr(lang, "吐纳纳灵", "Breathe"), InkColors.Teal),
                Triple("circulate", tr(lang, "周天运转", "Zhoutian"), InkColors.Bronze)
            )
            stances.forEach { (id, label, tint) ->
                val selected = previewState == null && activeStance == id
                Surface(
                    shape = RoundedCornerShape(8.dp),
                    color = if (selected) tint.copy(alpha = 0.18f) else InkColors.CardSoft,
                    border = BorderStroke(1.dp, if (selected) tint else InkColors.BorderSoft),
                    modifier = Modifier
                        .weight(1f)
                        .minimumInteractiveComponentSize()
                        .clip(RoundedCornerShape(8.dp))
                        .testTag("pixel_stance_$id")
                        .clickable {
                            previewState = null
                            onSelectStance(id)
                        }
                ) {
                    Box(
                        modifier = Modifier.padding(vertical = 8.dp),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(
                            text = label,
                            style = MaterialTheme.typography.labelSmall.copy(
                                fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium
                            ),
                            color = if (selected) tint else InkColors.InkSecondary
                        )
                    }
                }
            }
        }

        // Expandable State Gallery (观相图鉴) so user can inspect all 11 pixel states anytime
        AnimatedVisibility(visible = showAtlas) {
            Column(modifier = Modifier.padding(top = 8.dp)) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    StatePreviewChip(
                        label = tr(lang, "跟随实时", "Live"),
                        selected = previewState == null,
                        tint = InkColors.Jade,
                        testTag = "pixel_chip_live",
                        onClick = { previewState = null }
                    )
                    CultivatorPixelState.entries.forEach { st ->
                        val isLive = st == liveState
                        StatePreviewChip(
                            label = tr(
                                lang,
                                if (isLive) "${st.labelZh}·当前" else st.labelZh,
                                if (isLive) "${st.labelEn}*" else st.labelEn
                            ),
                            selected = previewState == st,
                            tint = when (st) {
                                CultivatorPixelState.TRIBULATION, CultivatorPixelState.INJURED -> InkColors.Seal
                                CultivatorPixelState.BREAKTHROUGH_READY, CultivatorPixelState.CIRCULATE, CultivatorPixelState.MINING -> InkColors.Bronze
                                CultivatorPixelState.LOW_QI -> InkColors.Sky
                                CultivatorPixelState.BREATHE, CultivatorPixelState.RESTING -> InkColors.Teal
                                else -> InkColors.Jade
                            },
                            testTag = "pixel_chip_${st.name.lowercase()}",
                            onClick = { previewState = if (previewState == st) null else st }
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun StatePreviewChip(
    label: String,
    selected: Boolean,
    tint: Color,
    testTag: String,
    onClick: () -> Unit
) {
    Surface(
        shape = RoundedCornerShape(8.dp),
        color = if (selected) tint.copy(alpha = 0.20f) else InkColors.CardSoft,
        border = BorderStroke(1.dp, if (selected) tint else InkColors.BorderSoft),
        modifier = Modifier
            .minimumInteractiveComponentSize()
            .clip(RoundedCornerShape(8.dp))
            .testTag(testTag)
            .clickable(onClick = onClick)
    ) {
        Text(
            text = label,
            modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
            style = MaterialTheme.typography.labelSmall.copy(
                fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium
            ),
            color = if (selected) tint else InkColors.InkSecondary
        )
    }
}

private fun DrawScope.drawPixelSanctuary(
    state: CultivatorPixelState,
    frame8: Int,
    frame16: Int,
    realm: Int,
    season: Int,
    isDark: Boolean,
    hasWeapon: Boolean,
    hasPet: Boolean,
    hasCompanion: Boolean,
    skyTop: Color,
    skyBottom: Color,
    ridgeFar: Color,
    ridgeNear: Color,
    groundColor: Color,
    groundTop: Color,
    robeColor: Color,
    sashColor: Color,
    stateTint: Color
) {
    val pen = PixelPen(this, size.width / PIXEL_GRID_W, size.height / PIXEL_GRID_H)
    fun px(x: Int, y: Int, w: Int = 1, h: Int = 1, color: Color) = pen.px(x, y, w, h, color)

    // 1. Stepped pixel sky bands
    for (row in 0 until 20) {
        px(0, row, PIXEL_GRID_W, 1, lerpColor(skyTop, skyBottom, row / 19f))
    }

    // 2. Moon / Sun / Storm Clouds
    if (state == CultivatorPixelState.TRIBULATION) {
        val cloudColor = if (isDark) Color(0xFF282233) else Color(0xFF393744)
        val shift = if (frame8 % 2 == 0) 0 else 1
        px(6 + shift, 1, 14, 3, cloudColor)
        px(9 + shift, 0, 8, 1, cloudColor)
        px(16, 2, 18, 3, cloudColor)
        px(20, 1, 10, 1, cloudColor)
        px(32 - shift, 1, 13, 3, cloudColor)
        px(10 + shift, 4, 28, 1, Color(0xFF6B657F).copy(alpha = 0.65f))
    } else if (isDark) {
        val moon = Color(0xFFF4E4BA)
        px(41, 2, 3, 4, moon)
        px(40, 3, 1, 2, moon)
        px(44, 3, 1, 2, moon)
        px(42, 3, 2, 2, skyTop)
        val starCol = Color(0xFFD8D0BA)
        val blink = frame8 % 4
        if (blink != 0) px(8, 3, 1, 1, starCol.copy(0.85f))
        if (blink != 2) px(17, 2, 1, 1, starCol.copy(0.75f))
        if (blink != 1) px(31, 4, 1, 1, starCol.copy(0.8f))
        if (blink != 3) px(47, 5, 1, 1, starCol.copy(0.65f))
    } else {
        val sun = Color(0xFFF2C879).copy(alpha = 0.55f)
        px(40, 2, 4, 4, sun)
        px(39, 3, 1, 2, sun)
        px(44, 3, 1, 2, sun)
    }

    // 3. Distant ink-wash mountains
    val farProfile = intArrayOf(
        15, 14, 14, 13, 12, 11, 11, 12, 13, 13, 14, 14, 13,
        12, 12, 11, 10, 10, 11, 12, 13, 14, 15, 15, 14, 13,
        13, 12, 12, 13, 14, 14, 13, 12, 11, 10, 9, 10, 11,
        12, 13, 14, 15, 15, 14, 13, 12, 12, 13, 14, 14, 15
    )
    for (x in 0 until PIXEL_GRID_W) {
        val top = farProfile[x % farProfile.size]
        px(x, top, 1, 20 - top, ridgeFar)
    }

    // 4. Closer ridge
    val nearProfile = intArrayOf(
        18, 17, 17, 16, 16, 17, 17, 18, 18, 19, 19, 19, 19,
        19, 19, 19, 19, 19, 19, 19, 19, 19, 19, 19, 19, 19,
        19, 19, 19, 19, 19, 19, 19, 19, 19, 19, 19, 19, 18,
        18, 17, 16, 15, 15, 16, 16, 17, 17, 18, 18, 18, 19
    )
    for (x in 0 until PIXEL_GRID_W) {
        val top = nearProfile[x % nearProfile.size]
        px(x, top, 1, 20 - top, ridgeNear)
    }

    // 5. Left bamboo & Right stone lantern
    val bambooColor = if (isDark) Color(0xFF285346) else Color(0xFF3E7866)
    val bambooLeaf = if (isDark) Color(0xFF3C7C68) else Color(0xFF55937F)
    val sway = if (frame8 in 2..5) 1 else 0
    px(4, 9, 1, 11, bambooColor)
    px(6, 12, 1, 8, bambooColor)
    px(3 + sway, 9, 2, 1, bambooLeaf)
    px(5 + sway, 11, 2, 1, bambooLeaf)
    px(7, 13, 2, 1, bambooLeaf)
    px(2 + sway, 14, 2, 1, bambooLeaf)

    val stoneCol = if (isDark) Color(0xFF6E6254) else Color(0xFF8B8071)
    val stoneDark = if (isDark) Color(0xFF4F463B) else Color(0xFF6D6356)
    val lanternGlow = if (state == CultivatorPixelState.RESTING || isDark) {
        if (frame8 % 2 == 0) Color(0xFFFFC15E) else Color(0xFFF29E38)
    } else {
        Color(0xFFE0A458)
    }
    px(43, 18, 5, 2, stoneDark)
    px(45, 14, 1, 4, stoneCol)
    px(44, 12, 3, 2, lanternGlow)
    px(43, 11, 5, 1, stoneDark)
    px(44, 10, 3, 1, stoneCol)
    if (isDark || state == CultivatorPixelState.RESTING) {
        px(42, 11, 7, 4, lanternGlow.copy(alpha = if (frame8 % 2 == 0) 0.16f else 0.10f))
    }

    // 6. Courtyard floor & pixel stone tiles
    px(0, 20, PIXEL_GRID_W, 1, groundTop)
    px(0, 21, PIXEL_GRID_W, 5, groundColor)
    for (tx in 2 until PIXEL_GRID_W step 6) {
        px(tx, 22, 3, 1, groundTop.copy(alpha = 0.55f))
        px(tx + 3, 24, 2, 1, groundTop.copy(alpha = 0.4f))
    }

    // 7. Seasonal ambient particles
    val particleCol = when (season) {
        0 -> Color(0xFFEBA0AD)
        1 -> Color(0xFFA8E68D)
        2 -> Color(0xFFD9953B)
        else -> Color(0xFFF0F4F7)
    }
    for (i in 0 until 6) {
        val pxX = (i * 9 + frame8 * (if (season == 1) 1 else 2)) % PIXEL_GRID_W
        val pxY = ((i * 5 + frame8) % 16) + 2
        if (abs(pxX - 25) > 5 || pxY < 8) {
            px(pxX, pxY, 1, 1, particleCol.copy(alpha = if (season == 1 && (frame8 + i) % 2 == 0) 0.9f else 0.65f))
        }
    }

    val cx = 25
    val matY = 20

    // 8. Meditation cushion / Lotus seat
    if (realm >= 3) {
        val petalCol = if (realm >= 10) Color(0xFFE5BA5C) else Color(0xFF5FA896)
        val petalShade = if (realm >= 10) Color(0xFF9E7022) else Color(0xFF2E6B5D)
        px(cx - 5, matY, 11, 2, petalShade)
        px(cx - 4, matY, 9, 1, petalCol)
        px(cx - 6, matY + 1, 1, 1, petalCol)
        px(cx + 5, matY + 1, 1, 1, petalCol)
    } else {
        px(cx - 4, matY, 9, 2, Color(0xFF7D5A36))
        px(cx - 3, matY, 7, 1, Color(0xFFB58B59))
    }

    // Frame-synced vertical bob / levitation
    val breathBob = when (state) {
        CultivatorPixelState.BREAKTHROUGH_READY -> -2 - (if (frame8 in 1..4) 1 else 0)
        CultivatorPixelState.CIRCULATE -> -1 - (if (frame16 in 4..10) 1 else 0)
        CultivatorPixelState.BREATHE -> when {
            frame16 in 4..8 -> -1
            else -> 0
        }
        CultivatorPixelState.MEDITATE -> if (frame16 in 6..11) -1 else 0
        CultivatorPixelState.IDLE -> if (frame8 in 3..5) -1 else 0
        CultivatorPixelState.TRIBULATION -> if (frame8 % 2 == 0) -1 else 0
        CultivatorPixelState.GATHERING -> if (frame8 % 4 < 2) 0 else -1
        CultivatorPixelState.MINING -> 0
        CultivatorPixelState.RESTING, CultivatorPixelState.INJURED, CultivatorPixelState.LOW_QI -> 1
    }
    val bodyBaseY = matY + breathBob

    // 9A. New Qi Background Layer (打坐 / 吐纳 / 周天运转)
    pen.drawQiBackgroundLayer(state, frame16, cx, matY, isDark, realm)

    // 9B. Rear effects for Breakthrough / Tribulation / Resting / Injured / Realm Halo
    when (state) {
        CultivatorPixelState.BREAKTHROUGH_READY -> {
            val auraGold = Color(0xFFECC15A)
            val auraSeal = Color(0xFFD95843)
            px(cx - 6, bodyBaseY - 12, 13, 13, auraGold.copy(alpha = if (frame8 % 2 == 0) 0.16f else 0.24f))
            px(cx - 2, bodyBaseY - 18, 5, 18, auraGold.copy(alpha = 0.14f))
            val cy1 = bodyBaseY - 4 - (frame8 * 2) % 10
            px(cx - 6, cy1, 1, 2, auraGold)
            px(cx + 6, cy1 - 2, 1, 2, auraSeal)
            px(cx - 4, cy1 - 4, 1, 1, auraGold)
            px(cx + 4, cy1 - 3, 1, 1, auraGold)
        }
        CultivatorPixelState.TRIBULATION -> {
            val domeCol = Color(0xFFE8BE55)
            px(cx - 6, bodyBaseY - 11, 1, 10, domeCol.copy(0.65f))
            px(cx + 6, bodyBaseY - 11, 1, 10, domeCol.copy(0.65f))
            px(cx - 5, bodyBaseY - 12, 11, 1, domeCol.copy(0.65f))
            px(cx - 5, bodyBaseY - 11, 11, 10, domeCol.copy(0.10f))
            val boltCol = if (frame8 % 2 == 0) Color(0xFFFFF4B8) else Color(0xFF9AC5FF)
            when (frame8 % 3) {
                0 -> {
                    px(13, 4, 1, 4, boltCol); px(14, 7, 1, 4, boltCol); px(13, 10, 1, 5, boltCol); px(14, 14, 1, 6, boltCol)
                }
                1 -> {
                    px(36, 4, 1, 5, boltCol); px(35, 8, 1, 4, boltCol); px(36, 11, 1, 5, boltCol); px(35, 15, 1, 5, boltCol)
                }
                else -> {
                    px(cx, 4, 1, 4, boltCol); px(cx + 1, 7, 1, 2, boltCol)
                    px(cx - 2, 8, 5, 1, Color(0xFFFFF4B8))
                }
            }
        }
        CultivatorPixelState.RESTING -> px(cx - 5, bodyBaseY - 9, 11, 9, Color(0xFF75C6B5).copy(alpha = 0.11f))
        CultivatorPixelState.INJURED -> if (frame8 % 2 == 0) px(cx - 5, bodyBaseY - 10, 11, 10, Color(0xFFD9534F).copy(alpha = 0.12f))
        else -> if (realm >= 6) {
            val halo = Color(0xFFE5BA5C).copy(alpha = 0.45f)
            px(cx - 3, bodyBaseY - 13, 7, 1, halo)
            px(cx - 4, bodyBaseY - 12, 1, 5, halo)
            px(cx + 4, bodyBaseY - 12, 1, 5, halo)
        }
    }

    if (realm >= 10) {
        val orbCol = if (realm >= 14) Color(0xFFFFDF7A) else Color(0xFF6BE0C0)
        val ox1 = cx - 7 + (frame8 % 2)
        val ox2 = cx + 7 - (frame8 % 2)
        val oy = bodyBaseY - 7 + (if (frame8 in 2..5) -1 else 1)
        px(ox1, oy, 2, 2, orbCol)
        px(ox2, oy - 1, 2, 2, orbCol)
    }

    if (hasWeapon) {
        val swHover = if (frame8 in 1..4) -1 else 0
        val blade = if (realm >= 8) Color(0xFF9DEAE0) else Color(0xFFD5DCE0)
        px(cx - 9, bodyBaseY - 10 + swHover, 1, 6, blade)
        px(cx - 10, bodyBaseY - 5 + swHover, 3, 1, Color(0xFFC99B45))
        px(cx - 9, bodyBaseY - 4 + swHover, 1, 2, Color(0xFF6E4B26))
    }

    // 10. Pixel Cultivator Character Sprite
    val skin = Color(0xFFF3CFA8)
    val skinShade = Color(0xFFD9AE85)
    val hair = Color(0xFF231F20)
    val hairPin = Color(0xFFD9AF55)
    val robeShadow = lerpColor(robeColor, Color.Black, 0.28f)
    val robeHighlight = lerpColor(robeColor, Color.White, 0.16f)
    val eyesColor = Color(0xFF1A1614)

    when (state) {
        CultivatorPixelState.GATHERING -> {
            val step = if (frame8 % 4 < 2) 0 else 1
            px(cx - 5, bodyBaseY - 8, 3, 4, Color(0xFFB5894B))
            px(cx - 4, bodyBaseY - 9, 2, 1, Color(0xFF47B37F))
            px(cx - 2, bodyBaseY - 1, 2, 1, robeShadow)
            px(cx + 1, bodyBaseY - 1, 2, 1, robeShadow)
            px(cx - 2, bodyBaseY - 6, 5, 5, robeColor)
            px(cx - 1, bodyBaseY - 6, 1, 5, robeHighlight)
            px(cx - 2, bodyBaseY - 4, 5, 1, sashColor)
            px(cx + 3, bodyBaseY - 5 + step, 2, 1, robeColor)
            px(cx + 5, bodyBaseY - 5 + step, 1, 1, skin)
            px(cx - 2, bodyBaseY - 11, 5, 4, hair)
            px(cx - 1, bodyBaseY - 13, 3, 2, hair)
            px(cx - 2, bodyBaseY - 12, 5, 1, hairPin)
            px(cx - 1, bodyBaseY - 10, 4, 3, skin)
            px(cx + 1, bodyBaseY - 9, 1, 1, eyesColor)
            val herbY = matY - 1 - step
            px(cx + 6, matY - 1, 1, 2, Color(0xFF2E8555))
            px(cx + 5, herbY, 3, 1, Color(0xFF5AD68D))
            if (frame8 % 2 == 0) px(cx + 6, herbY - 2, 1, 1, Color(0xFFA8FFD0))
        }

        CultivatorPixelState.MINING -> {
            val swing = frame8 % 4
            px(cx - 3, bodyBaseY - 1, 2, 1, robeShadow)
            px(cx, bodyBaseY - 1, 2, 1, robeShadow)
            px(cx - 3, bodyBaseY - 6, 5, 5, robeColor)
            px(cx - 3, bodyBaseY - 4, 5, 1, sashColor)
            px(cx - 3, bodyBaseY - 11, 5, 4, hair)
            px(cx - 2, bodyBaseY - 13, 3, 2, hair)
            px(cx - 3, bodyBaseY - 12, 5, 1, hairPin)
            px(cx - 2, bodyBaseY - 10, 4, 3, skin)
            px(cx, bodyBaseY - 9, 1, 1, eyesColor)
            val pickCol = Color(0xFFB5C4CE)
            val woodCol = Color(0xFF7D5631)
            when (swing) {
                0, 3 -> {
                    px(cx + 2, bodyBaseY - 7, 1, 1, skin)
                    px(cx + 2, bodyBaseY - 10, 1, 3, woodCol)
                    px(cx + 1, bodyBaseY - 11, 4, 1, pickCol)
                }
                1 -> {
                    px(cx + 2, bodyBaseY - 6, 1, 1, skin)
                    px(cx + 3, bodyBaseY - 7, 2, 1, woodCol)
                    px(cx + 4, bodyBaseY - 9, 1, 4, pickCol)
                }
                else -> {
                    px(cx + 2, bodyBaseY - 5, 1, 1, skin)
                    px(cx + 3, bodyBaseY - 4, 2, 1, woodCol)
                    px(cx + 5, bodyBaseY - 5, 1, 4, pickCol)
                    px(cx + 6, matY - 4, 1, 1, Color(0xFFFFE57F))
                    px(cx + 8, matY - 5, 1, 1, Color(0xFFFFE57F))
                    px(cx + 7, matY - 6, 1, 1, Color(0xFF8FF0FF))
                }
            }
            px(cx + 6, matY - 1, 5, 2, Color(0xFF5D5750))
            px(cx + 7, matY - 3, 3, 2, Color(0xFF47B3C7))
            px(cx + 8, matY - 4, 1, 1, Color(0xFFB6F7FF))
        }

        else -> {
            val slump = state == CultivatorPixelState.INJURED || state == CultivatorPixelState.LOW_QI || state == CultivatorPixelState.RESTING
            val headOffY = if (slump) 1 else 0
            val chestExpand = state == CultivatorPixelState.BREATHE && frame16 in 4..8

            px(cx - 4, bodyBaseY - 2, 9, 2, robeShadow)
            px(cx - 3, bodyBaseY - 3, 7, 1, robeColor)
            px(cx - 3, bodyBaseY - 7 + headOffY, 7, 4, robeColor)
            if (chestExpand) {
                // Slightly puffed bright chest during inhale/hold
                px(cx - 4, bodyBaseY - 6, 1, 2, robeColor)
                px(cx + 4, bodyBaseY - 6, 1, 2, robeColor)
                px(cx - 1, bodyBaseY - 7, 3, 2, lerpColor(robeHighlight, Color(0xFFA8FFE6), 0.25f))
            } else {
                px(cx - 1, bodyBaseY - 7 + headOffY, 3, 2, robeHighlight)
            }
            px(cx - 3, bodyBaseY - 4, 7, 1, sashColor)

            // Frame-animated sleeves / hands for 打坐, 吐纳, 周天运转
            when (state) {
                CultivatorPixelState.MEDITATE -> {
                    if (frame16 < 3) {
                        // Hands resting on knees before forming mudra
                        px(cx - 4, bodyBaseY - 4, 1, 2, robeColor)
                        px(cx + 4, bodyBaseY - 4, 1, 2, robeColor)
                        px(cx - 3, bodyBaseY - 3, 1, 1, skin)
                        px(cx + 3, bodyBaseY - 3, 1, 1, skin)
                    } else if (frame16 < 5) {
                        // Lifting hands toward center
                        px(cx - 4, bodyBaseY - 5, 1, 2, robeColor)
                        px(cx + 4, bodyBaseY - 5, 1, 2, robeColor)
                        px(cx - 2, bodyBaseY - 4, 1, 1, skin)
                        px(cx + 2, bodyBaseY - 4, 1, 1, skin)
                    } else {
                        // Cupped Dantian mudra (印诀)
                        px(cx - 4, bodyBaseY - 5, 1, 2, robeColor)
                        px(cx + 4, bodyBaseY - 5, 1, 2, robeColor)
                        px(cx - 1, bodyBaseY - 3, 3, 1, skin)
                    }
                }
                CultivatorPixelState.CIRCULATE -> {
                    // Alternating gentle palm sweep channeling Ren-Du meridians
                    val lift = if (frame16 in 4..11) -1 else 0
                    px(cx - 4, bodyBaseY - 5 + lift, 1, 2, robeColor)
                    px(cx + 4, bodyBaseY - 5 + lift, 1, 2, robeColor)
                    px(cx - 1, bodyBaseY - 3 + lift, 3, 1, skin)
                }
                else -> {
                    px(cx - 4, bodyBaseY - 5 + headOffY, 1, 2, robeColor)
                    px(cx + 4, bodyBaseY - 5 + headOffY, 1, 2, robeColor)
                    px(cx - 1, bodyBaseY - 3, 3, 1, skin)
                }
            }

            // Hair & face
            px(cx - 3, bodyBaseY - 12 + headOffY, 7, 5, hair)
            px(cx - 1, bodyBaseY - 14 + headOffY, 3, 2, hair)
            px(cx - 3, bodyBaseY - 13 + headOffY, 7, 1, hairPin)
            px(cx - 2, bodyBaseY - 11 + headOffY, 5, 4, skin)
            px(cx - 2, bodyBaseY - 8 + headOffY, 5, 1, skinShade.copy(alpha = 0.35f))

            // Eyes & facial expressions
            when (state) {
                CultivatorPixelState.IDLE -> {
                    if (frame8 == 7) {
                        px(cx - 1, bodyBaseY - 9, 1, 1, eyesColor)
                        px(cx + 1, bodyBaseY - 9, 1, 1, eyesColor)
                    } else {
                        px(cx - 1, bodyBaseY - 10, 1, 2, eyesColor)
                        px(cx + 1, bodyBaseY - 10, 1, 2, eyesColor)
                    }
                }
                CultivatorPixelState.MEDITATE -> {
                    px(cx - 2, bodyBaseY - 9, 2, 1, eyesColor)
                    px(cx + 1, bodyBaseY - 9, 2, 1, eyesColor)
                }
                CultivatorPixelState.BREATHE -> {
                    // Serene closed eyes + tiny breathing mouth dot on exhale
                    px(cx - 2, bodyBaseY - 9, 2, 1, eyesColor)
                    px(cx + 1, bodyBaseY - 9, 2, 1, eyesColor)
                    if (frame16 >= 9) px(cx, bodyBaseY - 8, 1, 1, Color(0xFF9E6B5C))
                }
                CultivatorPixelState.CIRCULATE -> {
                    // Brief glowing eye flash when qi crests Baihui crown
                    val eyeCol = if (frame16 in 5..8) Color(0xFF9DF7DF) else eyesColor
                    px(cx - 2, bodyBaseY - 9, 2, 1, eyeCol)
                    px(cx + 1, bodyBaseY - 9, 2, 1, eyeCol)
                }
                CultivatorPixelState.BREAKTHROUGH_READY -> {
                    val glowEye = if (frame8 % 2 == 0) Color(0xFFFFE57F) else Color(0xFF9DF7DF)
                    px(cx - 1, bodyBaseY - 10, 1, 1, glowEye)
                    px(cx + 1, bodyBaseY - 10, 1, 1, glowEye)
                }
                CultivatorPixelState.TRIBULATION -> {
                    px(cx - 1, bodyBaseY - 10, 1, 1, Color(0xFFFFC15E))
                    px(cx + 1, bodyBaseY - 10, 1, 1, Color(0xFFFFC15E))
                }
                CultivatorPixelState.RESTING -> {
                    px(cx - 2, bodyBaseY - 9 + headOffY, 2, 1, eyesColor)
                    px(cx + 1, bodyBaseY - 9 + headOffY, 2, 1, eyesColor)
                    val zy = bodyBaseY - 14 - (frame8 % 4)
                    val zCol = Color(0xFF7FD1C2)
                    px(cx + 5, zy, 2, 1, zCol)
                    px(cx + 6, zy + 1, 1, 1, zCol)
                    px(cx + 5, zy + 2, 2, 1, zCol)
                }
                CultivatorPixelState.INJURED -> {
                    px(cx - 2, bodyBaseY - 11 + headOffY, 5, 1, Color(0xFFF3ECE2))
                    px(cx - 1, bodyBaseY - 9 + headOffY, 1, 1, Color(0xFFB53B2B))
                    px(cx + 1, bodyBaseY - 9 + headOffY, 1, 1, Color(0xFFB53B2B))
                    px(cx + 4, bodyBaseY - 10 + (frame8 % 2), 1, 2, Color(0xFFE0574A))
                    px(cx + 6, bodyBaseY - 14 - (frame8 % 2), 1, 3, Color(0xFFD94A3D))
                    px(cx + 5, bodyBaseY - 13 - (frame8 % 2), 3, 1, Color(0xFFD94A3D))
                }
                CultivatorPixelState.LOW_QI -> {
                    px(cx - 1, bodyBaseY - 9 + headOffY, 1, 1, Color(0xFF536370))
                    px(cx + 1, bodyBaseY - 9 + headOffY, 1, 1, Color(0xFF536370))
                    px(cx + 4, bodyBaseY - 12 + (frame8 % 3), 1, 2, Color(0xFF6DA6CC))
                }
                else -> Unit
            }
        }
    }

    // 10B. Foreground Qi Flow Particle Layer (mudra spark, inhale/exhale streams, meridian comets)
    pen.drawQiForegroundLayer(state, frame16, cx, bodyBaseY, isDark, realm)

    // 11. Spirit Pet
    if (hasPet) {
        val petHop = if (frame8 % 4 == 1) -1 else 0
        val pxPet = 14
        val pyPet = matY - 1 + petHop
        val fur = if (isDark) Color(0xFFE8D8BE) else Color(0xFFF7EFE1)
        px(pxPet, pyPet - 2, 4, 3, fur)
        px(pxPet, pyPet - 3, 1, 1, fur)
        px(pxPet + 3, pyPet - 3, 1, 1, Color(0xFFE09184))
        px(pxPet + 2, pyPet - 1, 1, 1, Color(0xFF231F20))
        px(pxPet - 1, pyPet - 1, 1, 1, fur)
    }

    // 12. Companion Spirit Charm
    if (hasCompanion) {
        val charmY = 12 + if (frame8 in 2..5) -1 else 0
        px(35, charmY, 3, 3, Color(0xFFEBA0AD).copy(0.85f))
        px(36, charmY - 1, 1, 1, Color(0xFFD9AF55))
        px(36, charmY + 3, 1, 2, Color(0xFFC94B3A))
    }

    // 13. Tiny state indicator dot
    px(1, 24, 1, 1, stateTint)
}

private fun lerpColor(a: Color, b: Color, t: Float): Color {
    val c = t.coerceIn(0f, 1f)
    return Color(
        red = a.red + (b.red - a.red) * c,
        green = a.green + (b.green - a.green) * c,
        blue = a.blue + (b.blue - a.blue) * c,
        alpha = a.alpha + (b.alpha - a.alpha) * c
    )
}
