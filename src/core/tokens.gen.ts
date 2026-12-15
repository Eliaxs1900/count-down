// Generado por scripts/tokens.ts desde design/tokens.json. No lo edites a mano.
// © 2026 Elías Martín. Todos los derechos reservados (ver LICENSE).

export interface PaletteColor {
  readonly id: string;
  readonly hex: string;
  readonly oklch: readonly [number, number, number];
  readonly name: { readonly es: string; readonly en: string };
}

export const PALETTE: readonly PaletteColor[] = [
  {
    "id": "red",
    "hex": "#ff5a52",
    "oklch": [
      0.68718,
      0.20197,
      26.59236
    ],
    "name": {
      "es": "Rojo",
      "en": "Red"
    }
  },
  {
    "id": "coral",
    "hex": "#ff7a59",
    "oklch": [
      0.72901,
      0.16957,
      35.10529
    ],
    "name": {
      "es": "Coral",
      "en": "Coral"
    }
  },
  {
    "id": "orange",
    "hex": "#ff9433",
    "oklch": [
      0.76535,
      0.16502,
      57.60393
    ],
    "name": {
      "es": "Naranja",
      "en": "Orange"
    }
  },
  {
    "id": "amber",
    "hex": "#ffc233",
    "oklch": [
      0.84741,
      0.16102,
      83.38249
    ],
    "name": {
      "es": "Ámbar",
      "en": "Amber"
    }
  },
  {
    "id": "yellow",
    "hex": "#ffe14d",
    "oklch": [
      0.90948,
      0.16285,
      97.46231
    ],
    "name": {
      "es": "Amarillo",
      "en": "Yellow"
    }
  },
  {
    "id": "lime",
    "hex": "#d4e85a",
    "oklch": [
      0.88942,
      0.16589,
      116.67956
    ],
    "name": {
      "es": "Lima",
      "en": "Lime"
    }
  },
  {
    "id": "pistachio",
    "hex": "#a8db8a",
    "oklch": [
      0.83645,
      0.12032,
      134.54424
    ],
    "name": {
      "es": "Pistacho",
      "en": "Pistachio"
    }
  },
  {
    "id": "green",
    "hex": "#5dc87a",
    "oklch": [
      0.75004,
      0.14965,
      150.22333
    ],
    "name": {
      "es": "Verde",
      "en": "Green"
    }
  },
  {
    "id": "teal",
    "hex": "#3fc1ae",
    "oklch": [
      0.73598,
      0.11503,
      181.30025
    ],
    "name": {
      "es": "Turquesa",
      "en": "Teal"
    }
  },
  {
    "id": "cyan",
    "hex": "#45d0e0",
    "oklch": [
      0.79069,
      0.11791,
      206.1876
    ],
    "name": {
      "es": "Cian",
      "en": "Cyan"
    }
  },
  {
    "id": "sky",
    "hex": "#5cc2f7",
    "oklch": [
      0.77449,
      0.12113,
      234.04943
    ],
    "name": {
      "es": "Celeste",
      "en": "Sky"
    }
  },
  {
    "id": "blue",
    "hex": "#5a9cf8",
    "oklch": [
      0.69084,
      0.15214,
      257.04471
    ],
    "name": {
      "es": "Azul",
      "en": "Blue"
    }
  },
  {
    "id": "indigo",
    "hex": "#8c93f0",
    "oklch": [
      0.6969,
      0.13573,
      278.9811
    ],
    "name": {
      "es": "Índigo",
      "en": "Indigo"
    }
  },
  {
    "id": "violet",
    "hex": "#b98af0",
    "oklch": [
      0.71846,
      0.15079,
      304.10714
    ],
    "name": {
      "es": "Violeta",
      "en": "Violet"
    }
  },
  {
    "id": "fuchsia",
    "hex": "#f06bb4",
    "oklch": [
      0.71011,
      0.1812,
      348.61668
    ],
    "name": {
      "es": "Fucsia",
      "en": "Fuchsia"
    }
  },
  {
    "id": "slate",
    "hex": "#8fa3ae",
    "oklch": [
      0.70352,
      0.02768,
      231.81614
    ],
    "name": {
      "es": "Pizarra",
      "en": "Slate"
    }
  },
  {
    "id": "silver",
    "hex": "#d9dcdb",
    "oklch": [
      0.89188,
      0.00352,
      174.47179
    ],
    "name": {
      "es": "Plata",
      "en": "Silver"
    }
  },
  {
    "id": "white",
    "hex": "#fafaf7",
    "oklch": [
      0.98427,
      0.00395,
      106.47188
    ],
    "name": {
      "es": "Blanco",
      "en": "White"
    }
  }
];

export const RULES = {
  "minContrastOnBlack": 4.5,
  "lightnessMin": 0.6,
  "lightnessMax": 0.97,
  "chromaMax": 0.37,
  "endingRatio": 0.1,
  "endingMin": 5000,
  "endingMax": 60000,
  "alarmMax": 15000,
  "scaleMin": 0.25,
  "scaleDefault": 0.6,
  "scaleMax": 1
} as const;

export const MOTION = {
  "fast": 140,
  "base": 240,
  "slow": 420,
  "expand": 520
} as const;
