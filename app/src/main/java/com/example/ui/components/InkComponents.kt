package com.example.ui.components

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.game.FloatPopup
import com.example.game.LogEntry
import com.example.ui.theme.InkColors
import com.example.ui.theme.SerifDisplayFamily
import kotlinx.coroutines.launch

/**
 * Draws delicate Chinese classical bracket corners (回纹折角) onto a Surface/Card.
 */
fun Modifier.classicalCorners(
    color: Color = Color(0x80B59660),
    strokeWidth: Dp = 1.2.dp,
    cornerLength: Dp = 9.dp,
    inset: Dp = 5.dp
): Modifier = this.drawWithContent {
    drawContent()
    val sw = strokeWidth.toPx()
    val len = cornerLength.toPx()
    val pad = inset.toPx()
    val w = size.width
    val h = size.height
    if (w < (pad + len) * 2f || h < (pad + len) * 2f) return@drawWithContent
    // Top-left
    drawLine(color, Offset(pad, pad), Offset(pad + len, pad), sw)
    drawLine(color, Offset(pad, pad), Offset(pad, pad + len), sw)
    // Top-right
    drawLine(color, Offset(w - pad, pad), Offset(w - pad - len, pad), sw)
    drawLine(color, Offset(w - pad, pad), Offset(w - pad, pad + len), sw)
    // Bottom-left
    drawLine(color, Offset(pad, h - pad), Offset(pad + len, h - pad), sw)
    drawLine(color, Offset(pad, h - pad), Offset(pad, h - pad - len), sw)
    // Bottom-right
    drawLine(color, Offset(w - pad, h - pad), Offset(w - pad - len, h - pad), sw)
    drawLine(color, Offset(w - pad, h - pad), Offset(w - pad, h - pad - len), sw)
}

@Composable
fun InkCard(
    modifier: Modifier = Modifier,
    containerColor: Color = InkColors.CardBg,
    borderColor: Color = InkColors.Border,
    borderWidth: Dp = 1.dp,
    cornerRadius: Dp = 12.dp,
    withCorners: Boolean = false,
    contentPadding: PaddingValues = PaddingValues(14.dp),
    content: @Composable ColumnScope.() -> Unit
) {
    val surfaceMod = if (withCorners) {
        modifier.fillMaxWidth().classicalCorners(color = borderColor.copy(alpha = 0.72f))
    } else {
        modifier.fillMaxWidth()
    }
    Surface(
        modifier = surfaceMod,
        shape = RoundedCornerShape(cornerRadius),
        color = containerColor,
        border = BorderStroke(borderWidth, borderColor),
        tonalElevation = 1.dp,
        shadowElevation = 0.dp
    ) {
        Column(modifier = Modifier.padding(contentPadding), content = content)
    }
}

@Composable
fun RealmBanner(
    imageRes: Int,
    title: String,
    subtitle: String? = null,
    sealChar: String? = null,
    modifier: Modifier = Modifier,
    height: Dp = 112.dp
) {
    Surface(
        modifier = modifier
            .fillMaxWidth()
            .height(height)
            .classicalCorners(color = InkColors.CornerGold.copy(alpha = 0.65f), cornerLength = 12.dp, inset = 6.dp),
        shape = RoundedCornerShape(14.dp),
        color = InkColors.ParchmentSlate,
        border = BorderStroke(1.dp, InkColors.BorderStrong)
    ) {
        Box(modifier = Modifier.fillMaxSize()) {
            Image(
                painter = painterResource(id = imageRes),
                contentDescription = title,
                contentScale = ContentScale.Crop,
                modifier = Modifier.fillMaxSize().alpha(0.58f)
            )
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(
                        Brush.horizontalGradient(
                            colors = listOf(
                                InkColors.ParchmentBg.copy(alpha = 0.96f),
                                InkColors.ParchmentBg.copy(alpha = 0.74f),
                                InkColors.ParchmentBg.copy(alpha = 0.22f)
                            )
                        )
                    )
            )
            // Subtle top-to-bottom warm vignette
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(
                        Brush.verticalGradient(
                            colors = listOf(
                                Color.Transparent,
                                InkColors.ParchmentBg.copy(alpha = 0.28f)
                            )
                        )
                    )
            )
            Row(
                modifier = Modifier.fillMaxSize().padding(horizontal = 18.dp, vertical = 12.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                if (!sealChar.isNullOrBlank()) {
                    VermilionSeal(text = sealChar, size = 40.dp)
                }
                Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.Center) {
                    Text(
                        text = title,
                        style = MaterialTheme.typography.titleLarge.copy(
                            fontFamily = SerifDisplayFamily,
                            fontWeight = FontWeight.Bold,
                            letterSpacing = 1.6.sp
                        ),
                        color = InkColors.Ink,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                    if (!subtitle.isNullOrBlank()) {
                        Spacer(Modifier.height(4.dp))
                        Text(
                            text = subtitle,
                            style = MaterialTheme.typography.bodySmall.copy(lineHeight = 16.sp),
                            color = InkColors.InkMuted,
                            maxLines = 2,
                            overflow = TextOverflow.Ellipsis
                        )
                    }
                }
            }
        }
    }
}

@Composable
fun VermilionSeal(
    text: String,
    size: Dp = 32.dp,
    color: Color = InkColors.Seal,
    filled: Boolean = true,
    modifier: Modifier = Modifier
) {
    Box(
        modifier = modifier
            .size(size)
            .clip(RoundedCornerShape(5.dp))
            .background(if (filled) color else color.copy(alpha = 0.10f))
            .border(1.2.dp, if (filled) InkColors.IvoryText.copy(alpha = 0.35f) else color, RoundedCornerShape(5.dp))
            .border(0.6.dp, color, RoundedCornerShape(5.dp)),
        contentAlignment = Alignment.Center
    ) {
        Text(
            text = text.take(2),
            color = if (filled) InkColors.IvoryText else color,
            fontFamily = SerifDisplayFamily,
            fontWeight = FontWeight.Bold,
            fontSize = (size.value * if (text.length > 1) 0.32f else 0.48f).sp,
            lineHeight = (size.value * 0.48f).sp,
            textAlign = TextAlign.Center,
            maxLines = 2
        )
    }
}

@Composable
fun InkBadge(
    text: String,
    containerColor: Color = InkColors.ParchmentChip,
    contentColor: Color = InkColors.InkSecondary,
    borderColor: Color = InkColors.BorderSoft,
    modifier: Modifier = Modifier
) {
    Surface(
        modifier = modifier,
        shape = RoundedCornerShape(6.dp),
        color = containerColor,
        border = BorderStroke(0.8.dp, borderColor)
    ) {
        Text(
            text = text,
            modifier = Modifier.padding(horizontal = 7.dp, vertical = 2.5.dp),
            style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.SemiBold),
            color = contentColor,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis
        )
    }
}

@Composable
fun InkActionButton(
    text: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    primary: Boolean = false,
    tint: Color = if (primary) InkColors.Seal else InkColors.Jade,
    icon: ImageVector? = null,
    testTag: String? = null
) {
    val bg = when {
        !enabled -> InkColors.ParchmentChip.copy(alpha = 0.65f)
        primary -> tint
        else -> InkColors.CardSoft
    }
    val fg = when {
        !enabled -> InkColors.InkDisabled
        primary -> InkColors.IvoryText
        else -> tint
    }
    val border = when {
        !enabled -> InkColors.BorderSoft
        primary -> tint.copy(alpha = 0.9f)
        else -> tint.copy(alpha = 0.42f)
    }
    val baseMod = if (testTag != null) modifier.testTag(testTag) else modifier
    Surface(
        modifier = baseMod
            .minimumInteractiveComponentSize()
            .heightIn(min = 48.dp)
            .clip(RoundedCornerShape(10.dp))
            .clickable(enabled = enabled, onClick = onClick),
        shape = RoundedCornerShape(10.dp),
        color = bg,
        border = BorderStroke(1.dp, border)
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
            horizontalArrangement = Arrangement.Center,
            verticalAlignment = Alignment.CenterVertically
        ) {
            if (icon != null) {
                Icon(icon, contentDescription = null, tint = fg, modifier = Modifier.size(16.dp))
                Spacer(Modifier.width(5.dp))
            }
            Text(
                text = text,
                style = MaterialTheme.typography.labelLarge.copy(lineHeight = 15.sp),
                color = fg,
                textAlign = TextAlign.Center,
                maxLines = 2,
                overflow = TextOverflow.Ellipsis
            )
        }
    }
}

@Composable
fun InkProgressBar(
    progress: Float,
    color: Color = InkColors.Jade,
    trackColor: Color = InkColors.ParchmentDeep,
    height: Dp = 8.dp,
    modifier: Modifier = Modifier
) {
    val clamped by animateFloatAsState(
        targetValue = progress.coerceIn(0f, 1f),
        animationSpec = tween(420, easing = FastOutSlowInEasing),
        label = "ink_progress"
    )
    Box(
        modifier = modifier
            .fillMaxWidth()
            .height(height)
            .clip(RoundedCornerShape(height / 2))
            .background(trackColor)
            .border(0.6.dp, InkColors.BorderSoft, RoundedCornerShape(height / 2))
    ) {
        Box(
            modifier = Modifier
                .fillMaxHeight()
                .fillMaxWidth(clamped)
                .clip(RoundedCornerShape(height / 2))
                .background(
                    Brush.horizontalGradient(
                        listOf(color.copy(alpha = 0.85f), color)
                    )
                )
        )
    }
}

@Composable
fun SectionHeading(
    title: String,
    trailing: (@Composable () -> Unit)? = null,
    modifier: Modifier = Modifier
) {
    Row(
        modifier = modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Box(
                modifier = Modifier
                    .size(7.dp)
                    .graphicsLayer { rotationZ = 45f }
                    .background(InkColors.Seal)
            )
            Text(
                text = title,
                style = MaterialTheme.typography.titleMedium.copy(
                    fontFamily = SerifDisplayFamily,
                    fontWeight = FontWeight.Bold,
                    letterSpacing = 0.8.sp
                ),
                color = InkColors.Ink
            )
        }
        if (trailing != null) trailing()
    }
}

@Composable
fun SubTabRow(
    labels: List<String>,
    selectedIndex: Int,
    onSelect: (Int) -> Unit,
    modifier: Modifier = Modifier,
    badgeDots: Set<Int> = emptySet(),
    testTagPrefix: String = "subtab"
) {
    val scrollable = labels.size >= 5
    val sealColor = InkColors.Seal
    Row(
        modifier = modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(10.dp))
            .background(InkColors.ParchmentSlate)
            .border(1.dp, InkColors.BorderSoft, RoundedCornerShape(10.dp))
            .then(if (scrollable) Modifier.horizontalScroll(rememberScrollState()) else Modifier)
            .padding(4.dp),
        horizontalArrangement = Arrangement.spacedBy(4.dp)
    ) {
        labels.forEachIndexed { idx, label ->
            val active = idx == selectedIndex
            val hasBadge = idx in badgeDots
            val itemMod = if (scrollable) {
                Modifier.widthIn(min = 66.dp)
            } else {
                Modifier.weight(1f)
            }
            Surface(
                modifier = itemMod
                    .minimumInteractiveComponentSize()
                    .heightIn(min = 44.dp)
                    .testTag("${testTagPrefix}_$idx")
                    .clip(RoundedCornerShape(8.dp))
                    .clickable { onSelect(idx) },
                shape = RoundedCornerShape(8.dp),
                color = if (active) InkColors.CardBg else Color.Transparent,
                border = if (active) BorderStroke(1.dp, InkColors.BorderStrong) else null
            ) {
                Box(
                    contentAlignment = Alignment.Center,
                    modifier = Modifier
                        .drawBehind {
                            if (active) {
                                drawLine(
                                    color = sealColor,
                                    start = Offset(size.width * 0.28f, size.height - 2.dp.toPx()),
                                    end = Offset(size.width * 0.72f, size.height - 2.dp.toPx()),
                                    strokeWidth = 2.dp.toPx()
                                )
                            }
                        }
                        .padding(horizontal = 8.dp, vertical = 6.dp)
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(4.dp)
                    ) {
                        Text(
                            text = label,
                            style = MaterialTheme.typography.labelMedium.copy(
                                fontWeight = if (active) FontWeight.Bold else FontWeight.Medium
                            ),
                            color = if (active) InkColors.SealText else InkColors.InkMuted,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                        if (hasBadge) {
                            Box(
                                modifier = Modifier
                                    .size(6.dp)
                                    .clip(RoundedCornerShape(50))
                                    .background(sealColor)
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun StatMiniChip(
    label: String,
    value: String,
    valueColor: Color = InkColors.Ink,
    modifier: Modifier = Modifier
) {
    Surface(
        modifier = modifier,
        shape = RoundedCornerShape(8.dp),
        color = InkColors.CardSoft,
        border = BorderStroke(0.8.dp, InkColors.BorderSoft)
    ) {
        Column(
            modifier = Modifier.padding(horizontal = 6.dp, vertical = 5.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text(label, style = MaterialTheme.typography.labelSmall, color = InkColors.InkFaint, maxLines = 1)
            Spacer(Modifier.height(1.dp))
            Text(
                value,
                style = MaterialTheme.typography.labelMedium.copy(fontWeight = FontWeight.Bold),
                color = valueColor,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
        }
    }
}

@Composable
fun EmptyHintCard(icon: ImageVector, text: String, modifier: Modifier = Modifier) {
    InkCard(modifier = modifier, containerColor = InkColors.CardSoft, borderColor = InkColors.BorderSoft) {
        Column(
            modifier = Modifier.fillMaxWidth().padding(vertical = 12.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            Icon(icon, contentDescription = null, tint = InkColors.InkFaint, modifier = Modifier.size(26.dp))
            Text(
                text = text,
                style = MaterialTheme.typography.bodySmall,
                color = InkColors.InkMuted,
                textAlign = TextAlign.Center
            )
        }
    }
}

@Composable
fun FloatPopupOverlay(floats: List<FloatPopup>, modifier: Modifier = Modifier) {
    Box(
        modifier = modifier.fillMaxWidth().padding(top = 10.dp),
        contentAlignment = Alignment.TopCenter
    ) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(4.dp)
        ) {
            floats.takeLast(3).forEach { fp ->
                key(fp.id) {
                    FloatingGainChip(fp)
                }
            }
        }
    }
}

@Composable
private fun FloatingGainChip(fp: FloatPopup) {
    val alpha = remember { Animatable(0f) }
    val offsetY = remember { Animatable(18f) }
    LaunchedEffect(fp.id) {
        launch {
            alpha.animateTo(1f, tween(160))
            alpha.animateTo(0f, tween(700, delayMillis = 260))
        }
        launch {
            offsetY.animateTo(-14f, tween(1050, easing = FastOutSlowInEasing))
        }
    }
    Surface(
        modifier = Modifier.graphicsLayer {
            this.alpha = alpha.value
            this.translationY = offsetY.value
        },
        shape = RoundedCornerShape(20.dp),
        color = InkColors.CardBg.copy(alpha = 0.96f),
        border = BorderStroke(1.dp, Color(fp.colorHex).copy(alpha = 0.55f)),
        shadowElevation = 2.dp
    ) {
        Text(
            text = fp.text,
            modifier = Modifier.padding(horizontal = 12.dp, vertical = 3.dp),
            style = MaterialTheme.typography.labelLarge.copy(fontWeight = FontWeight.Bold),
            color = Color(fp.colorHex)
        )
    }
}

@Composable
fun logColor(type: String): Color = when (type) {
    "title" -> InkColors.SealText
    "gold" -> InkColors.BronzeDark
    "success" -> InkColors.JadeText
    "danger" -> InkColors.Seal
    "dao" -> InkColors.Plum
    "info" -> InkColors.Teal
    else -> InkColors.InkMuted
}

@Composable
fun LogRow(entry: LogEntry) {
    Row(
        modifier = Modifier.fillMaxWidth().padding(vertical = 3.dp),
        horizontalArrangement = Arrangement.spacedBy(7.dp),
        verticalAlignment = Alignment.Top
    ) {
        Box(
            modifier = Modifier
                .padding(top = 6.dp)
                .size(5.dp)
                .graphicsLayer { rotationZ = 45f }
                .background(logColor(entry.type).copy(alpha = 0.78f))
        )
        Text(
            text = entry.text,
            style = MaterialTheme.typography.bodySmall.copy(
                lineHeight = 16.sp,
                fontWeight = if (entry.type == "title") FontWeight.Bold else FontWeight.Normal
            ),
            color = logColor(entry.type)
        )
    }
}
