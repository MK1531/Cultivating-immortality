package com.example.ui.theme

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.ReadOnlyComposable
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.R

data class InkPalette(
    val isDark: Boolean,
    val ParchmentBg: Color,
    val ParchmentSlate: Color,
    val ParchmentChip: Color,
    val ParchmentDeep: Color,
    val CardBg: Color,
    val CardSoft: Color,
    val Border: Color,
    val BorderStrong: Color,
    val BorderSoft: Color,
    val BorderLight: Color,
    val CornerGold: Color,
    val Ink: Color,
    val InkStrong: Color,
    val InkBody: Color,
    val InkSecondary: Color,
    val InkMuted: Color,
    val InkSubtle: Color,
    val InkFaint: Color,
    val InkDisabled: Color,
    val Seal: Color,
    val SealDark: Color,
    val SealText: Color,
    val SealTint: Color,
    val Jade: Color,
    val JadeDark: Color,
    val JadeText: Color,
    val JadeTint: Color,
    val JadeSoftBg: Color,
    val Bronze: Color,
    val BronzeDark: Color,
    val BronzeText: Color,
    val BronzeTint: Color,
    val BronzeSoftBg: Color,
    val Teal: Color,
    val TealTint: Color,
    val Plum: Color,
    val PlumTint: Color,
    val Sky: Color,
    val Rose: Color,
    val IvoryText: Color
)

// Day Theme: 宣纸·松烟·朱砂·石青·藤黄·黛紫
val DayInkPalette = InkPalette(
    isDark = false,
    ParchmentBg = Color(0xFFF5F0E6),
    ParchmentSlate = Color(0xFFECE2D0),
    ParchmentChip = Color(0xFFE9DFCE),
    ParchmentDeep = Color(0xFFE0D4BE),
    CardBg = Color(0xFFFDFBF6),
    CardSoft = Color(0xFFF6F0E3),
    Border = Color(0xFFD1C2A8),
    BorderStrong = Color(0xFFC2AF8E),
    BorderSoft = Color(0xFFDDD1BB),
    BorderLight = Color(0xFFE8DEC9),
    CornerGold = Color(0xFFB59660),
    Ink = Color(0xFF1D1A15),
    InkStrong = Color(0xFF252019),
    InkBody = Color(0xFF3A3227),
    InkSecondary = Color(0xFF4F4537),
    InkMuted = Color(0xFF5E5241),
    InkSubtle = Color(0xFF706350),
    InkFaint = Color(0xFF83755F),
    InkDisabled = Color(0xFF9A8D78),
    Seal = Color(0xFFA83525),
    SealDark = Color(0xFF852619),
    SealText = Color(0xFF7A2216),
    SealTint = Color(0x1FA83525),
    Jade = Color(0xFF266958),
    JadeDark = Color(0xFF1B5042),
    JadeText = Color(0xFF184A3D),
    JadeTint = Color(0x1C266958),
    JadeSoftBg = Color(0xFFE3F0EB),
    Bronze = Color(0xFF9B6D24),
    BronzeDark = Color(0xFF734E13),
    BronzeText = Color(0xFF7E5718),
    BronzeTint = Color(0x219B6D24),
    BronzeSoftBg = Color(0xFFF7EED6),
    Teal = Color(0xFF1D5466),
    TealTint = Color(0x1D1D5466),
    Plum = Color(0xFF53396B),
    PlumTint = Color(0x1C53396B),
    Sky = Color(0xFF23577A),
    Rose = Color(0xFF8C2D20),
    IvoryText = Color(0xFFFDFBF6)
)

// Night Theme: 玄墨·古铜·朱印·翠玉·琥珀·紫霭
val NightInkPalette = InkPalette(
    isDark = true,
    ParchmentBg = Color(0xFF161310),
    ParchmentSlate = Color(0xFF1E1A15),
    ParchmentChip = Color(0xFF2A241E),
    ParchmentDeep = Color(0xFF332C24),
    CardBg = Color(0xFF221E18),
    CardSoft = Color(0xFF1C1813),
    Border = Color(0xFF473E32),
    BorderStrong = Color(0xFF605341),
    BorderSoft = Color(0xFF383026),
    BorderLight = Color(0xFF2E271E),
    CornerGold = Color(0xFFB59254),
    Ink = Color(0xFFF2EADF),
    InkStrong = Color(0xFFEBE1D2),
    InkBody = Color(0xFFD6CBB9),
    InkSecondary = Color(0xFFC2B59F),
    InkMuted = Color(0xFFAFA28C),
    InkSubtle = Color(0xFF9A8D78),
    InkFaint = Color(0xFF857966),
    InkDisabled = Color(0xFF6B6050),
    Seal = Color(0xFFC94B3A),
    SealDark = Color(0xFF9E3628),
    SealText = Color(0xFFE77E6E),
    SealTint = Color(0x2EC94B3A),
    Jade = Color(0xFF3F9A82),
    JadeDark = Color(0xFF6AC0A8),
    JadeText = Color(0xFF71C7AF),
    JadeTint = Color(0x283F9A82),
    JadeSoftBg = Color(0xFF192B25),
    Bronze = Color(0xFFC99B45),
    BronzeDark = Color(0xFFE0BA6E),
    BronzeText = Color(0xFFDAB162),
    BronzeTint = Color(0x28C99B45),
    BronzeSoftBg = Color(0xFF2B2314),
    Teal = Color(0xFF56A1B7),
    TealTint = Color(0x2856A1B7),
    Plum = Color(0xFFA585CF),
    PlumTint = Color(0x26A585CF),
    Sky = Color(0xFF66A6CC),
    Rose = Color(0xFFD46A5B),
    IvoryText = Color(0xFFFBF6EE)
)

val LocalInkPalette = staticCompositionLocalOf { DayInkPalette }

/**
 * Dynamic theme-aware color facade: resolves cleanly to Day Xuan-Paper or Night Xuan-Ink.
 */
object InkColors {
    val isDark: Boolean @Composable @ReadOnlyComposable get() = LocalInkPalette.current.isDark
    val ParchmentBg: Color @Composable @ReadOnlyComposable get() = LocalInkPalette.current.ParchmentBg
    val ParchmentSlate: Color @Composable @ReadOnlyComposable get() = LocalInkPalette.current.ParchmentSlate
    val ParchmentChip: Color @Composable @ReadOnlyComposable get() = LocalInkPalette.current.ParchmentChip
    val ParchmentDeep: Color @Composable @ReadOnlyComposable get() = LocalInkPalette.current.ParchmentDeep
    val CardBg: Color @Composable @ReadOnlyComposable get() = LocalInkPalette.current.CardBg
    val CardSoft: Color @Composable @ReadOnlyComposable get() = LocalInkPalette.current.CardSoft
    val Border: Color @Composable @ReadOnlyComposable get() = LocalInkPalette.current.Border
    val BorderStrong: Color @Composable @ReadOnlyComposable get() = LocalInkPalette.current.BorderStrong
    val BorderSoft: Color @Composable @ReadOnlyComposable get() = LocalInkPalette.current.BorderSoft
    val BorderLight: Color @Composable @ReadOnlyComposable get() = LocalInkPalette.current.BorderLight
    val CornerGold: Color @Composable @ReadOnlyComposable get() = LocalInkPalette.current.CornerGold
    val Ink: Color @Composable @ReadOnlyComposable get() = LocalInkPalette.current.Ink
    val InkStrong: Color @Composable @ReadOnlyComposable get() = LocalInkPalette.current.InkStrong
    val InkBody: Color @Composable @ReadOnlyComposable get() = LocalInkPalette.current.InkBody
    val InkSecondary: Color @Composable @ReadOnlyComposable get() = LocalInkPalette.current.InkSecondary
    val InkMuted: Color @Composable @ReadOnlyComposable get() = LocalInkPalette.current.InkMuted
    val InkSubtle: Color @Composable @ReadOnlyComposable get() = LocalInkPalette.current.InkSubtle
    val InkFaint: Color @Composable @ReadOnlyComposable get() = LocalInkPalette.current.InkFaint
    val InkDisabled: Color @Composable @ReadOnlyComposable get() = LocalInkPalette.current.InkDisabled
    val Seal: Color @Composable @ReadOnlyComposable get() = LocalInkPalette.current.Seal
    val SealDark: Color @Composable @ReadOnlyComposable get() = LocalInkPalette.current.SealDark
    val SealText: Color @Composable @ReadOnlyComposable get() = LocalInkPalette.current.SealText
    val SealTint: Color @Composable @ReadOnlyComposable get() = LocalInkPalette.current.SealTint
    val Jade: Color @Composable @ReadOnlyComposable get() = LocalInkPalette.current.Jade
    val JadeDark: Color @Composable @ReadOnlyComposable get() = LocalInkPalette.current.JadeDark
    val JadeText: Color @Composable @ReadOnlyComposable get() = LocalInkPalette.current.JadeText
    val JadeTint: Color @Composable @ReadOnlyComposable get() = LocalInkPalette.current.JadeTint
    val JadeSoftBg: Color @Composable @ReadOnlyComposable get() = LocalInkPalette.current.JadeSoftBg
    val Bronze: Color @Composable @ReadOnlyComposable get() = LocalInkPalette.current.Bronze
    val BronzeDark: Color @Composable @ReadOnlyComposable get() = LocalInkPalette.current.BronzeDark
    val BronzeText: Color @Composable @ReadOnlyComposable get() = LocalInkPalette.current.BronzeText
    val BronzeTint: Color @Composable @ReadOnlyComposable get() = LocalInkPalette.current.BronzeTint
    val BronzeSoftBg: Color @Composable @ReadOnlyComposable get() = LocalInkPalette.current.BronzeSoftBg
    val Teal: Color @Composable @ReadOnlyComposable get() = LocalInkPalette.current.Teal
    val TealTint: Color @Composable @ReadOnlyComposable get() = LocalInkPalette.current.TealTint
    val Plum: Color @Composable @ReadOnlyComposable get() = LocalInkPalette.current.Plum
    val PlumTint: Color @Composable @ReadOnlyComposable get() = LocalInkPalette.current.PlumTint
    val Sky: Color @Composable @ReadOnlyComposable get() = LocalInkPalette.current.Sky
    val Rose: Color @Composable @ReadOnlyComposable get() = LocalInkPalette.current.Rose
    val IvoryText: Color @Composable @ReadOnlyComposable get() = LocalInkPalette.current.IvoryText
}

private fun buildColorScheme(p: InkPalette) = if (p.isDark) {
    darkColorScheme(
        primary = p.Seal,
        onPrimary = p.IvoryText,
        primaryContainer = p.SealTint,
        onPrimaryContainer = p.SealText,
        secondary = p.Jade,
        onSecondary = p.IvoryText,
        secondaryContainer = p.JadeSoftBg,
        onSecondaryContainer = p.JadeDark,
        tertiary = p.Bronze,
        onTertiary = p.ParchmentBg,
        tertiaryContainer = p.BronzeSoftBg,
        onTertiaryContainer = p.BronzeDark,
        background = p.ParchmentBg,
        onBackground = p.Ink,
        surface = p.CardBg,
        onSurface = p.InkStrong,
        surfaceVariant = p.ParchmentChip,
        onSurfaceVariant = p.InkMuted,
        outline = p.Border,
        outlineVariant = p.BorderSoft,
        error = p.Seal,
        onError = p.IvoryText
    )
} else {
    lightColorScheme(
        primary = p.Seal,
        onPrimary = p.IvoryText,
        primaryContainer = p.SealTint,
        onPrimaryContainer = p.SealText,
        secondary = p.Jade,
        onSecondary = p.IvoryText,
        secondaryContainer = p.JadeSoftBg,
        onSecondaryContainer = p.JadeDark,
        tertiary = p.Bronze,
        onTertiary = p.IvoryText,
        tertiaryContainer = p.BronzeSoftBg,
        onTertiaryContainer = p.BronzeDark,
        background = p.ParchmentBg,
        onBackground = p.Ink,
        surface = p.CardBg,
        onSurface = p.InkStrong,
        surfaceVariant = p.ParchmentChip,
        onSurfaceVariant = p.InkMuted,
        outline = p.Border,
        outlineVariant = p.BorderSoft,
        error = p.Seal,
        onError = p.IvoryText
    )
}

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
fun XiuxianTheme(darkMode: Boolean = false, content: @Composable () -> Unit) {
    val palette = if (darkMode) NightInkPalette else DayInkPalette
    CompositionLocalProvider(LocalInkPalette provides palette) {
        MaterialTheme(
            colorScheme = buildColorScheme(palette),
            typography = XiuxianTypography,
            shapes = XiuxianShapes,
            content = content
        )
    }
}
