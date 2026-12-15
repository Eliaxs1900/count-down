// Generado por scripts/tokens.ts desde design/tokens.json. No lo edites a mano.
// © 2026 Elías Martín. Todos los derechos reservados (ver LICENSE).

package app.pleno.design

import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp

data class PlenoColor(val id: String, val color: Color, val nameEs: String, val nameEn: String)

data class ChromeColor(val light: Color, val dark: Color)

object PlenoTokens {
    object Palette {
        val Red = PlenoColor("red", Color(0xFFFF5A52), "Rojo", "Red")
        val Coral = PlenoColor("coral", Color(0xFFFF7A59), "Coral", "Coral")
        val Orange = PlenoColor("orange", Color(0xFFFF9433), "Naranja", "Orange")
        val Amber = PlenoColor("amber", Color(0xFFFFC233), "Ámbar", "Amber")
        val Yellow = PlenoColor("yellow", Color(0xFFFFE14D), "Amarillo", "Yellow")
        val Lime = PlenoColor("lime", Color(0xFFD4E85A), "Lima", "Lime")
        val Pistachio = PlenoColor("pistachio", Color(0xFFA8DB8A), "Pistacho", "Pistachio")
        val Green = PlenoColor("green", Color(0xFF5DC87A), "Verde", "Green")
        val Teal = PlenoColor("teal", Color(0xFF3FC1AE), "Turquesa", "Teal")
        val Cyan = PlenoColor("cyan", Color(0xFF45D0E0), "Cian", "Cyan")
        val Sky = PlenoColor("sky", Color(0xFF5CC2F7), "Celeste", "Sky")
        val Blue = PlenoColor("blue", Color(0xFF5A9CF8), "Azul", "Blue")
        val Indigo = PlenoColor("indigo", Color(0xFF8C93F0), "Índigo", "Indigo")
        val Violet = PlenoColor("violet", Color(0xFFB98AF0), "Violeta", "Violet")
        val Fuchsia = PlenoColor("fuchsia", Color(0xFFF06BB4), "Fucsia", "Fuchsia")
        val Slate = PlenoColor("slate", Color(0xFF8FA3AE), "Pizarra", "Slate")
        val Silver = PlenoColor("silver", Color(0xFFD9DCDB), "Plata", "Silver")
        val White = PlenoColor("white", Color(0xFFFAFAF7), "Blanco", "White")
        val all = listOf(Red, Coral, Orange, Amber, Yellow, Lime, Pistachio, Green, Teal, Cyan, Sky, Blue, Indigo, Violet, Fuchsia, Slate, Silver, White)
    }

    object Chrome {
        val Bg = ChromeColor(Color(0xFFF6F5F1), Color(0xFF0D1110))
        val Surface = ChromeColor(Color(0xFFFFFFFF), Color(0xFF151A19))
        val Sunken = ChromeColor(Color(0xFFEEECE6), Color(0xFF1C2220))
        val Line = ChromeColor(Color(0xFFE3E0D8), Color(0xFF29302E))
        val Ink = ChromeColor(Color(0xFF14302A), Color(0xFFECF1EE))
        val InkSoft = ChromeColor(Color(0xFF56625D), Color(0xFFA3ADA9))
        val InkFaint = ChromeColor(Color(0xFF8A928E), Color(0xFF6F7975))
        val Accent = ChromeColor(Color(0xFF14302A), Color(0xFFECF1EE))
        val OnAccent = ChromeColor(Color(0xFFFFFFFF), Color(0xFF0D1110))
        val Danger = ChromeColor(Color(0xFFB3261E), Color(0xFFF2B8B5))
    }

    object Rules {
        const val MIN_CONTRAST_ON_BLACK: Double = 4.5
        const val LIGHTNESS_MIN: Double = 0.6
        const val LIGHTNESS_MAX: Double = 0.97
        const val CHROMA_MAX: Double = 0.37
        const val ENDING_RATIO: Double = 0.1
        const val ENDING_MIN: Double = 5000.0
        const val ENDING_MAX: Double = 60000.0
        const val ALARM_MAX: Double = 15000.0
        const val SCALE_MIN: Double = 0.25
        const val SCALE_DEFAULT: Double = 0.6
        const val SCALE_MAX: Double = 1.0
    }

    object Radius {
        val Sm = 10.dp
        val Md = 14.dp
        val Lg = 20.dp
        val Xl = 28.dp
        val Pill = 999.dp
    }

    object Space {
        val S1 = 4.dp
        val S2 = 8.dp
        val S3 = 12.dp
        val S4 = 16.dp
        val S5 = 20.dp
        val S6 = 24.dp
        val S8 = 32.dp
        val S10 = 40.dp
        val S14 = 56.dp
    }

    object Motion {
        const val FAST_MS = 140
        const val BASE_MS = 240
        const val SLOW_MS = 420
        const val EXPAND_MS = 520
        val EaseOut = CubicBezierEasing(0.16f, 1f, 0.3f, 1f)
        val EaseInOut = CubicBezierEasing(0.65f, 0f, 0.35f, 1f)
        val EaseStandard = CubicBezierEasing(0.2f, 0f, 0f, 1f)
    }

    object Digits {
        const val WEIGHT = 600
        const val TRACKING_EM = -0.02f
    }
}
