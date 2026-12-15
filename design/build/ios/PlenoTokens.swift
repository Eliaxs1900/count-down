// Generado por scripts/tokens.ts desde design/tokens.json. No lo edites a mano.
// © 2026 Elías Martín. Todos los derechos reservados (ver LICENSE).

import SwiftUI

public struct PlenoColor: Identifiable, Hashable, Sendable {
    public let id: String
    public let hex: UInt32
    public let nameEs: String
    public let nameEn: String
    public var color: Color { Color(plenoHex: hex) }
}

public extension Color {
    init(plenoHex hex: UInt32) {
        self.init(.sRGB,
                  red: Double((hex >> 16) & 0xFF) / 255,
                  green: Double((hex >> 8) & 0xFF) / 255,
                  blue: Double(hex & 0xFF) / 255,
                  opacity: 1)
    }
}

public enum PlenoTokens {
    public enum Palette {
        public static let red = PlenoColor(id: "red", hex: 0xFF5A52, nameEs: "Rojo", nameEn: "Red")
        public static let coral = PlenoColor(id: "coral", hex: 0xFF7A59, nameEs: "Coral", nameEn: "Coral")
        public static let orange = PlenoColor(id: "orange", hex: 0xFF9433, nameEs: "Naranja", nameEn: "Orange")
        public static let amber = PlenoColor(id: "amber", hex: 0xFFC233, nameEs: "Ámbar", nameEn: "Amber")
        public static let yellow = PlenoColor(id: "yellow", hex: 0xFFE14D, nameEs: "Amarillo", nameEn: "Yellow")
        public static let lime = PlenoColor(id: "lime", hex: 0xD4E85A, nameEs: "Lima", nameEn: "Lime")
        public static let pistachio = PlenoColor(id: "pistachio", hex: 0xA8DB8A, nameEs: "Pistacho", nameEn: "Pistachio")
        public static let green = PlenoColor(id: "green", hex: 0x5DC87A, nameEs: "Verde", nameEn: "Green")
        public static let teal = PlenoColor(id: "teal", hex: 0x3FC1AE, nameEs: "Turquesa", nameEn: "Teal")
        public static let cyan = PlenoColor(id: "cyan", hex: 0x45D0E0, nameEs: "Cian", nameEn: "Cyan")
        public static let sky = PlenoColor(id: "sky", hex: 0x5CC2F7, nameEs: "Celeste", nameEn: "Sky")
        public static let blue = PlenoColor(id: "blue", hex: 0x5A9CF8, nameEs: "Azul", nameEn: "Blue")
        public static let indigo = PlenoColor(id: "indigo", hex: 0x8C93F0, nameEs: "Índigo", nameEn: "Indigo")
        public static let violet = PlenoColor(id: "violet", hex: 0xB98AF0, nameEs: "Violeta", nameEn: "Violet")
        public static let fuchsia = PlenoColor(id: "fuchsia", hex: 0xF06BB4, nameEs: "Fucsia", nameEn: "Fuchsia")
        public static let slate = PlenoColor(id: "slate", hex: 0x8FA3AE, nameEs: "Pizarra", nameEn: "Slate")
        public static let silver = PlenoColor(id: "silver", hex: 0xD9DCDB, nameEs: "Plata", nameEn: "Silver")
        public static let white = PlenoColor(id: "white", hex: 0xFAFAF7, nameEs: "Blanco", nameEn: "White")
        public static let all: [PlenoColor] = [red, coral, orange, amber, yellow, lime, pistachio, green, teal, cyan, sky, blue, indigo, violet, fuchsia, slate, silver, white]
    }

    /// Colores de la interfaz: (claro, oscuro).
    public enum Chrome {
        public static let bg = (light: Color(plenoHex: 0xF6F5F1), dark: Color(plenoHex: 0x0D1110))
        public static let surface = (light: Color(plenoHex: 0xFFFFFF), dark: Color(plenoHex: 0x151A19))
        public static let sunken = (light: Color(plenoHex: 0xEEECE6), dark: Color(plenoHex: 0x1C2220))
        public static let line = (light: Color(plenoHex: 0xE3E0D8), dark: Color(plenoHex: 0x29302E))
        public static let ink = (light: Color(plenoHex: 0x14302A), dark: Color(plenoHex: 0xECF1EE))
        public static let inkSoft = (light: Color(plenoHex: 0x56625D), dark: Color(plenoHex: 0xA3ADA9))
        public static let inkFaint = (light: Color(plenoHex: 0x8A928E), dark: Color(plenoHex: 0x6F7975))
        public static let accent = (light: Color(plenoHex: 0x14302A), dark: Color(plenoHex: 0xECF1EE))
        public static let onAccent = (light: Color(plenoHex: 0xFFFFFF), dark: Color(plenoHex: 0x0D1110))
        public static let danger = (light: Color(plenoHex: 0xB3261E), dark: Color(plenoHex: 0xF2B8B5))
    }

    public enum Rules {
        public static let minContrastOnBlack: Double = 4.5
        public static let lightnessMin: Double = 0.6
        public static let lightnessMax: Double = 0.97
        public static let chromaMax: Double = 0.37
        public static let endingRatio: Double = 0.1
        public static let endingMin: Double = 5000
        public static let endingMax: Double = 60000
        public static let alarmMax: Double = 15000
        public static let scaleMin: Double = 0.25
        public static let scaleDefault: Double = 0.6
        public static let scaleMax: Double = 1
    }

    public enum Radius {
        public static let sm: CGFloat = 10
        public static let md: CGFloat = 14
        public static let lg: CGFloat = 20
        public static let xl: CGFloat = 28
        public static let pill: CGFloat = 999
    }

    public enum Space {
        public static let s1: CGFloat = 4
        public static let s2: CGFloat = 8
        public static let s3: CGFloat = 12
        public static let s4: CGFloat = 16
        public static let s5: CGFloat = 20
        public static let s6: CGFloat = 24
        public static let s8: CGFloat = 32
        public static let s10: CGFloat = 40
        public static let s14: CGFloat = 56
    }

    public enum Motion {
        public static let fast: Double = 0.14
        public static let base: Double = 0.24
        public static let slow: Double = 0.42
        public static let expand: Double = 0.52
        public static let easeOut = Animation.timingCurve(0.16, 1, 0.3, 1, duration: base)
        public static let easeInOut = Animation.timingCurve(0.65, 0, 0.35, 1, duration: base)
        public static let easeStandard = Animation.timingCurve(0.2, 0, 0, 1, duration: base)
    }

    public enum Digits {
        public static let weight: Font.Weight = .semibold
        public static let tracking: CGFloat = -0.02
    }
}
