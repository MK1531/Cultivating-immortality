package com.example.ui.theme

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.Typography
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.R

// Exact Xuan Paper Ink-Wash Palette from the original React app
object InkColors {
    val ParchmentBg = Color(0xFFF4EFE4)
    val ParchmentSlate = Color(0xFFEFE7D8)
    val ParchmentChip = Color(0xFFEBE2D2)
    val ParchmentDeep = Color(0xFFE5DCCB)
    val CardBg = Color(0xFFFBF8F1)
    val CardSoft = Color(0xFFF8F3E8)

    val Border = Color(0xFFD3C5AD)
    val BorderStrong = Color(0xFFCFC0A7)
    val BorderSoft = Color(0xFFDFD3BE)
    val BorderLight = Color(0xFFE5DAC6)

    val Ink = Color(0xFF1F1C17)
    val InkStrong = Color(0xFF26211B)
    val InkBody = Color(0xFF383128)
    val InkSecondary = Color(0xFF4E4538)
    val InkMuted = Color(0xFF574D3F)
    val InkSubtle = Color(0xFF6B5F4F)
    val InkFaint = Color(0xFF7A6D59)
    val InkDisabled = Color(0xFF8A7D6A)

    val Seal = Color(0xFFA63A2A)
    val SealDark = Color(0xFF8D2F21)
    val SealText = Color(0xFF7D281C)
    val SealTint = Color(0x24A63A2A)

    val Jade = Color(0xFF2E6F5E)
    val JadeDark = Color(0xFF225849)
    val JadeText = Color(0xFF1E5444)
    val JadeTint = Color(0x1F2E6F5E)
    val JadeSoftBg = Color(0xFFE6F1EB)

    val Bronze = Color(0xFF8F6B2E)
    val BronzeDark = Color(0xFF6E4F19)
    val BronzeText = Color(0xFF7F5B1D)
    val BronzeTint = Color(0x248F6B2E)
    val BronzeSoftBg = Color(0xFFF6EBD4)

    val Teal = Color(0xFF1F5C6B)
    val TealTint = Color(0x1F1F5C6B)

    val Plum = Color(0xFF4A3560)
    val PlumTint = Color(0x1F4A3560)

    val Sky = Color(0xFF245A7A)
    val Rose = Color(0xFF8C2D20)
    val IvoryText = Color(0xFFFBF8F1)
}

private val XiuxianColorScheme = lightColorScheme(
    primary = InkColors.Seal,
    onPrimary = InkColors.IvoryText,
    primaryContainer = InkColors.SealTint,
    onPrimaryContainer = InkColors.SealText,
    secondary = InkColors.Jade,
    onSecondary = InkColors.IvoryText,
    secondaryContainer = InkColors.JadeSoftBg,
    onSecondaryContainer = InkColors.JadeDark,
    tertiary = InkColors.Bronze,
    onTertiary = InkColors.IvoryText,
    tertiaryContainer = InkColors.BronzeSoftBg,
    onTertiaryContainer = InkColors.BronzeDark,
    background = InkColors.ParchmentBg,
    onBackground = InkColors.Ink,
    surface = InkColors.CardBg,
    onSurface = InkColors.InkStrong,
    surfaceVariant = InkColors.ParchmentChip,
    onSurfaceVariant = InkColors.InkMuted,
    outline = InkColors.Border,
    outlineVariant = InkColors.BorderSoft,
    error = InkColors.Seal,
    onError = InkColors.IvoryText
)

val DisplayFontFamily = FontFamily(
    Font(R.font.cinzel, FontWeight.Normal),
    Font(R.font.cinzel, FontWeight.SemiBold),
    Font(R.font.cinzel, FontWeight.Bold)
)

val BodyFontFamily = FontFamily(
    Font(R.font.space_grotesk, FontWeight.Normal),
    Font(R.font.space_grotesk, FontWeight.Medium),
    Font(R.font.space_grotesk, FontWeight.Bold)
)

val SerifDisplayFamily = FontFamily.Serif

val XiuxianTypography = Typography(
    displayLarge = TextStyle(
        fontFamily = DisplayFontFamily,
        fontWeight = FontWeight.Bold,
        fontSize = 36.sp,
        lineHeight = 42.sp,
        letterSpacing = 2.sp
    ),
    headlineMedium = TextStyle(
        fontFamily = SerifDisplayFamily,
        fontWeight = FontWeight.Bold,
        fontSize = 22.sp,
        lineHeight = 28.sp,
        letterSpacing = 1.2.sp
    ),
    titleLarge = TextStyle(
        fontFamily = SerifDisplayFamily,
        fontWeight = FontWeight.Bold,
        fontSize = 18.sp,
        lineHeight = 24.sp,
        letterSpacing = 0.8.sp
    ),
    titleMedium = TextStyle(
        fontFamily = SerifDisplayFamily,
        fontWeight = FontWeight.SemiBold,
        fontSize = 15.sp,
        lineHeight = 20.sp,
        letterSpacing = 0.5.sp
    ),
    titleSmall = TextStyle(
        fontFamily = BodyFontFamily,
        fontWeight = FontWeight.SemiBold,
        fontSize = 13.sp,
        lineHeight = 18.sp
    ),
    bodyLarge = TextStyle(
        fontFamily = BodyFontFamily,
        fontWeight = FontWeight.Normal,
        fontSize = 15.sp,
        lineHeight = 22.sp
    ),
    bodyMedium = TextStyle(
        fontFamily = BodyFontFamily,
        fontWeight = FontWeight.Normal,
        fontSize = 13.sp,
        lineHeight = 19.sp
    ),
    bodySmall = TextStyle(
        fontFamily = BodyFontFamily,
        fontWeight = FontWeight.Normal,
        fontSize = 11.sp,
        lineHeight = 15.sp
    ),
    labelLarge = TextStyle(
        fontFamily = BodyFontFamily,
        fontWeight = FontWeight.SemiBold,
        fontSize = 13.sp,
        lineHeight = 16.sp
    ),
    labelMedium = TextStyle(
        fontFamily = BodyFontFamily,
        fontWeight = FontWeight.Medium,
        fontSize = 11.sp,
        lineHeight = 14.sp
    ),
    labelSmall = TextStyle(
        fontFamily = BodyFontFamily,
        fontWeight = FontWeight.Medium,
        fontSize = 10.sp,
        lineHeight = 12.sp
    )
)

val XiuxianShapes = Shapes(
    small = RoundedCornerShape(8.dp),
    medium = RoundedCornerShape(12.dp),
    large = RoundedCornerShape(16.dp),
    extraLarge = RoundedCornerShape(22.dp)
)

@Composable
fun XiuxianTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = XiuxianColorScheme,
        typography = XiuxianTypography,
        shapes = XiuxianShapes,
        content = content
    )
}
