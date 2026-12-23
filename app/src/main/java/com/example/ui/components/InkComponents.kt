package com.example.ui.components

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.game.FloatPopup
import com.example.game.LogEntry
import com.example.ui.theme.InkColors
import com.example.ui.theme.SerifDisplayFamily

@Composable
fun InkCard(
    modifier: Modifier = Modifier,
    containerColor: Color = InkColors.CardBg,
    borderColor: Color = InkColors.Border,
    borderWidth: Dp = 1.dp,
    cornerRadius: Dp = 12.dp,
    contentPadding: PaddingValues = PaddingValues(14.dp),
    content: @Composable ColumnScope.() -> Unit
) {
    Surface(
        modifier = modifier.fillMaxWidth(),
        shape = RoundedCornerShape(cornerRadius),
        color = containerColor,
        border = BorderStroke(borderWidth, borderColor),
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
    height: Dp = 116.dp
) {
    Surface(
        modifier = modifier.fillMaxWidth().height(height),
        shape = RoundedCornerShape(14.dp),
        color = InkColors.ParchmentSlate,
        border = BorderStroke(1.dp, InkColors.BorderStrong)
    ) {
        Box(modifier = Modifier.fillMaxSize()) {
            Image(
                painter = painterResource(id = imageRes),
                contentDescription = title,
                contentScale = ContentScale.Crop,
                modifier = Modifier.fillMaxSize().alpha(0.55f)
            )
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(
                        Brush.horizontalGradient(
                            colors = listOf(
                                InkColors.ParchmentBg.copy(alpha = 0.94f),
                                InkColors.ParchmentBg.copy(alpha = 0.62f),
                                InkColors.ParchmentBg.copy(alpha = 0.18f)
                            )
                        )
                    )
            )
            Row(
                modifier = Modifier.fillMaxSize().padding(horizontal = 16.dp, vertical = 12.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                if (!sealChar.isNullOrBlank()) {
                    VermilionSeal(text = sealChar, size = 38.dp)
                }
                Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.Center) {
                    Text(
                        text = title,
                        style = MaterialTheme.typography.titleLarge.copy(
                            fontFamily = SerifDisplayFamily,
                            fontWeight = FontWeight.Bold,
                            letterSpacing = 1.5.sp
                        ),
                        color = InkColors.Ink,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                    if (!subtitle.isNullOrBlank()) {
                        Spacer(Modifier.height(4.dp))
                        Text(
                            text = subtitle,
                            style = MaterialTheme.typography.bodySmall,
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
            .clip(RoundedCornerShape(4.dp))
            .background(if (filled) color else color.copy(alpha = 0.10f))
            .border(1.2.dp, color, RoundedCornerShape(4.dp)),
        contentAlignment = Alignment.Center
    ) {
        Text(
            text = text.take(2),
            color = if (filled) InkColors.IvoryText else color,
            fontFamily = SerifDisplayFamily,
            fontWeight = FontWeight.Bold,
            fontSize = (size.value * if (text.length > 1) 0.34f else 0.48f).sp,
            lineHeight = (size.value * 0.50f).sp,
            maxLines = 1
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
            modifier = Modifier.padding(horizontal = 7.dp, vertical = 2.dp),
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
        primary -> tint
        else -> tint.copy(alpha = 0.45f)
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
            modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp),
            horizontalArrangement = Arrangement.Center,
            verticalAlignment = Alignment.CenterVertically
        ) {
            if (icon != null) {
                Icon(icon, contentDescription = null, tint = fg, modifier = Modifier.size(16.dp))
                Spacer(Modifier.width(6.dp))
            }
            Text(
                text = text,
                style = MaterialTheme.typography.labelLarge,
                color = fg,
                maxLines = 1,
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
        animationSpec = tween(350),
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
                .background(color)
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
            Box(modifier = Modifier.width(3.dp).height(15.dp).background(InkColors.Seal, RoundedCornerShape(2.dp)))
            Text(
                text = title,
                style = MaterialTheme.typography.titleMedium.copy(fontFamily = SerifDisplayFamily, fontWeight = FontWeight.Bold),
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
    testTagPrefix: String = "subtab"
) {
    Row(
        modifier = modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(10.dp))
            .background(InkColors.ParchmentSlate)
            .border(1.dp, InkColors.BorderSoft, RoundedCornerShape(10.dp))
            .padding(4.dp),
        horizontalArrangement = Arrangement.spacedBy(4.dp)
    ) {
        labels.forEachIndexed { idx, label ->
            val active = idx == selectedIndex
            Surface(
                modifier = Modifier
                    .weight(1f)
                    .minimumInteractiveComponentSize()
                    .heightIn(min = 44.dp)
                    .testTag("${testTagPrefix}_$idx")
                    .clip(RoundedCornerShape(8.dp))
                    .clickable { onSelect(idx) },
                shape = RoundedCornerShape(8.dp),
                color = if (active) InkColors.CardBg else Color.Transparent,
                border = if (active) BorderStroke(1.dp, InkColors.BorderStrong) else null
            ) {
                Box(contentAlignment = Alignment.Center, modifier = Modifier.padding(horizontal = 4.dp, vertical = 6.dp)) {
                    Text(
                        text = label,
                        style = MaterialTheme.typography.labelMedium.copy(
                            fontWeight = if (active) FontWeight.Bold else FontWeight.Medium
                        ),
                        color = if (active) InkColors.SealText else InkColors.InkMuted,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }
            }
        }
    }
}

@Composable
fun StatMiniChip(label: String, value: String, valueColor: Color = InkColors.Ink, modifier: Modifier = Modifier) {
    Surface(
        modifier = modifier,
        shape = RoundedCornerShape(8.dp),
        color = InkColors.CardSoft,
        border = BorderStroke(0.8.dp, InkColors.BorderSoft)
    ) {
        Column(modifier = Modifier.padding(horizontal = 8.dp, vertical = 5.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            Text(label, style = MaterialTheme.typography.labelSmall, color = InkColors.InkFaint, maxLines = 1)
            Text(value, style = MaterialTheme.typography.labelMedium.copy(fontWeight = FontWeight.Bold), color = valueColor, maxLines = 1)
        }
    }
}

@Composable
fun FloatPopupOverlay(floats: List<FloatPopup>, modifier: Modifier = Modifier) {
    Box(modifier = modifier.fillMaxWidth().padding(top = 6.dp), contentAlignment = Alignment.TopCenter) {
        Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(2.dp)) {
            floats.takeLast(3).forEach { fp ->
                AnimatedVisibility(visible = true, enter = fadeIn() + slideInVertically { it / 2 }, exit = fadeOut()) {
                    Surface(
                        shape = RoundedCornerShape(20.dp),
                        color = InkColors.CardBg.copy(alpha = 0.92f),
                        border = BorderStroke(1.dp, Color(fp.colorHex).copy(alpha = 0.5f))
                    ) {
                        Text(
                            text = fp.text,
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 2.dp),
                            style = MaterialTheme.typography.labelMedium.copy(fontWeight = FontWeight.Bold),
                            color = Color(fp.colorHex)
                        )
                    }
                }
            }
        }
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
        horizontalArrangement = Arrangement.spacedBy(6.dp),
        verticalAlignment = Alignment.Top
    ) {
        Box(
            modifier = Modifier
                .padding(top = 6.dp)
                .size(5.dp)
                .clip(RoundedCornerShape(3.dp))
                .background(logColor(entry.type).copy(alpha = 0.7f))
        )
        Text(
            text = entry.text,
            style = MaterialTheme.typography.bodySmall.copy(
                fontWeight = if (entry.type == "title") FontWeight.Bold else FontWeight.Normal
            ),
            color = logColor(entry.type)
        )
    }
}
