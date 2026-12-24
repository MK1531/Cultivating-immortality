package com.example.ui.components

import androidx.compose.animation.core.*
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.VolumeOff
import androidx.compose.material.icons.automirrored.rounded.VolumeUp
import androidx.compose.material.icons.rounded.DarkMode
import androidx.compose.material.icons.rounded.Language
import androidx.compose.material.icons.rounded.LightMode
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.R
import com.example.game.GameData
import com.example.game.I18n
import com.example.game.Lang
import com.example.game.tr
import com.example.ui.GameUiState
import com.example.ui.theme.DisplayFontFamily
import com.example.ui.theme.InkColors
import com.example.ui.theme.SerifDisplayFamily

@Composable
fun TitleScreen(
    ui: GameUiState,
    onStart: () -> Unit,
    onToggleLang: () -> Unit,
    onToggleMute: () -> Unit,
    onToggleTheme: () -> Unit
) {
    val lang = ui.lang
    val s = ui.game
    val hasProgress = s.turn > 1 || s.cult > 0 || s.realm > 0 || s.reincarnations > 0
    val realmObj = GameData.REALMS.getOrElse(s.realm) { GameData.REALMS.first() }

    val inf = rememberInfiniteTransition(label = "bg_drift")
    val scale by inf.animateFloat(
        initialValue = 1.0f,
        targetValue = 1.07f,
        animationSpec = infiniteRepeatable(tween(18000, easing = FastOutSlowInEasing), RepeatMode.Reverse),
        label = "scale_drift"
    )

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(InkColors.ParchmentBg)
    ) {
        Image(
            painter = painterResource(id = R.drawable.title_ink_landscape),
            contentDescription = tr(lang, "水墨仙山", "Ink Mountain Landscape"),
            contentScale = ContentScale.Crop,
            modifier = Modifier.fillMaxSize().scale(scale)
        )
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(
                    Brush.verticalGradient(
                        0.0f to InkColors.ParchmentBg.copy(alpha = 0.55f),
                        0.45f to InkColors.ParchmentBg.copy(alpha = 0.72f),
                        1.0f to InkColors.ParchmentBg.copy(alpha = 0.94f)
                    )
                )
        )

        // Corner theme / language / audio controls
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .statusBarsPadding()
                .padding(horizontal = 12.dp, vertical = 8.dp),
            horizontalArrangement = Arrangement.End,
            verticalAlignment = Alignment.CenterVertically
        ) {
            IconButton(
                onClick = onToggleTheme,
                modifier = Modifier.testTag("title_theme_btn")
            ) {
                Icon(
                    if (ui.isDarkMode) Icons.Rounded.LightMode else Icons.Rounded.DarkMode,
                    contentDescription = tr(lang, "切换昼夜主题", "Toggle Theme"),
                    tint = InkColors.InkStrong
                )
            }
            IconButton(
                onClick = onToggleLang,
                modifier = Modifier.testTag("title_lang_btn")
            ) {
                Icon(Icons.Rounded.Language, contentDescription = "Language", tint = InkColors.InkStrong)
            }
            IconButton(
                onClick = onToggleMute,
                modifier = Modifier.testTag("title_mute_btn")
            ) {
                Icon(
                    if (ui.isMuted) Icons.AutoMirrored.Rounded.VolumeOff else Icons.AutoMirrored.Rounded.VolumeUp,
                    contentDescription = "Sound",
                    tint = InkColors.InkStrong
                )
            }
        }

        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 28.dp)
                .navigationBarsPadding(),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            // Double vermilion seal centerpiece
            Box(
                modifier = Modifier
                    .size(74.dp)
                    .background(InkColors.Seal, RoundedCornerShape(8.dp))
                    .border(2.dp, InkColors.IvoryText.copy(alpha = 0.85f), RoundedCornerShape(6.dp))
                    .padding(6.dp),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = tr(lang, "问道\n长生", "DAO\nLIFE"),
                    fontFamily = SerifDisplayFamily,
                    fontWeight = FontWeight.Bold,
                    fontSize = 18.sp,
                    lineHeight = 22.sp,
                    textAlign = TextAlign.Center,
                    color = InkColors.IvoryText
                )
            }

            Spacer(Modifier.height(22.dp))

            Text(
                text = tr(lang, "文字修仙", "INK IMMORTAL"),
                style = MaterialTheme.typography.displayLarge.copy(
                    fontFamily = if (lang == Lang.EN) DisplayFontFamily else SerifDisplayFamily,
                    letterSpacing = if (lang == Lang.EN) 3.sp else 8.sp,
                    fontSize = if (lang == Lang.EN) 32.sp else 40.sp
                ),
                color = InkColors.Ink,
                textAlign = TextAlign.Center
            )

            Spacer(Modifier.height(10.dp))

            Text(
                text = tr(lang, "宣纸水墨 · 五行灵根 · 秘境问道", "Xuan Paper Ink · Five Elements · Endless Dao"),
                style = MaterialTheme.typography.bodyMedium.copy(letterSpacing = 1.sp),
                color = InkColors.InkMuted,
                textAlign = TextAlign.Center
            )

            Spacer(Modifier.height(28.dp))

            if (hasProgress) {
                Surface(
                    modifier = Modifier.classicalCorners(
                        color = InkColors.CornerGold.copy(alpha = 0.65f),
                        cornerLength = 9.dp,
                        inset = 4.dp
                    ),
                    shape = RoundedCornerShape(12.dp),
                    color = InkColors.CardBg.copy(alpha = 0.90f),
                    border = BorderStroke(1.dp, InkColors.BorderStrong)
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 18.dp, vertical = 12.dp),
                        horizontalArrangement = Arrangement.spacedBy(18.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            Text(tr(lang, "境界", "Realm"), style = MaterialTheme.typography.labelSmall, color = InkColors.InkFaint)
                            Text(I18n.realmLabel(lang, s.realm, realmObj.name), style = MaterialTheme.typography.titleSmall, color = InkColors.SealText)
                        }
                        Box(Modifier.width(1.dp).height(26.dp).background(InkColors.BorderSoft))
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            Text(tr(lang, "仙历", "Year"), style = MaterialTheme.typography.labelSmall, color = InkColors.InkFaint)
                            Text(tr(lang, "第${s.year}年·${I18n.seasonLabel(lang, s.season)}", "Y${s.year}·${I18n.seasonLabel(lang, s.season)}"), style = MaterialTheme.typography.titleSmall, color = InkColors.Ink)
                        }
                        Box(Modifier.width(1.dp).height(26.dp).background(InkColors.BorderSoft))
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            Text(tr(lang, "转世", "Lives"), style = MaterialTheme.typography.labelSmall, color = InkColors.InkFaint)
                            Text("${s.reincarnations + 1}", style = MaterialTheme.typography.titleSmall, color = InkColors.BronzeDark)
                        }
                    }
                }
                Spacer(Modifier.height(24.dp))
            }

            Button(
                onClick = onStart,
                modifier = Modifier
                    .fillMaxWidth(0.78f)
                    .heightIn(min = 52.dp)
                    .testTag("start_game_button"),
                shape = RoundedCornerShape(12.dp),
                colors = ButtonDefaults.buttonColors(containerColor = InkColors.Seal, contentColor = InkColors.IvoryText),
                border = BorderStroke(1.dp, InkColors.SealDark)
            ) {
                Icon(Icons.Rounded.PlayArrow, contentDescription = null, modifier = Modifier.size(20.dp))
                Spacer(Modifier.width(8.dp))
                Text(
                    text = if (hasProgress) tr(lang, "再续仙途", "Continue Journey") else tr(lang, "踏入仙途", "Begin Journey"),
                    style = MaterialTheme.typography.titleMedium.copy(letterSpacing = 1.5.sp),
                    fontWeight = FontWeight.Bold
                )
            }
        }
    }
}
