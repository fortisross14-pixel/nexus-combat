import { getEyePalette, getHairPalette, getSkinPalette } from './catalog';
import type {
  AccessoryId,
  BackdropStyleId,
  BrowStyleId,
  EyeStyleId,
  FaceRecipe,
  FaceShapeId,
  FacialHairId,
  HairStyleId,
  MouthStyleId,
  NoseStyleId,
  RenderOptions,
} from './types';

interface HeadGeometry {
  path: string;
  shadePath: string;
  highlightPath: string;
  chinY: number;
  jawY: number;
  jawHalfWidth: number;
  templeX: number; // left temple x (right is 256 - templeX)
  earX: number;
  earY: number;
  neckHalfWidth: number;
}

const HEAD_GEOMETRY: Record<FaceShapeId, HeadGeometry> = {
  oval: {
    path: 'M 78 106 C 78 64, 98 48, 128 48 C 158 48, 178 64, 178 106 C 178 144, 168 171, 148 184 C 139 190, 134 192, 128 192 C 122 192, 117 190, 108 184 C 88 171, 78 144, 78 106 Z',
    shadePath: 'M 158 56 C 171 69, 178 86, 178 106 C 178 144, 168 171, 148 184 C 139 190, 134 192, 128 192 L 128 185 C 145 182, 160 164, 164 134 C 168 106, 166 76, 158 56 Z',
    highlightPath: 'M 92 78 C 98 63, 111 55, 125 55 C 112 60, 101 70, 96 86 Z',
    chinY: 192,
    jawY: 158,
    jawHalfWidth: 42,
    templeX: 78,
    earX: 77,
    earY: 124,
    neckHalfWidth: 23,
  },
  square: {
    path: 'M 76 104 C 76 63, 96 48, 128 48 C 160 48, 180 63, 180 104 L 179 148 C 178 164, 168 176, 152 184 C 142 189, 136 191, 128 191 C 120 191, 114 189, 104 184 C 88 176, 78 164, 77 148 Z',
    shadePath: 'M 160 56 C 174 68, 180 85, 180 104 L 179 148 C 178 164, 168 176, 152 184 C 142 189, 136 191, 128 191 L 128 184 C 147 182, 164 167, 166 144 L 167 104 C 167 82, 165 66, 160 56 Z',
    highlightPath: 'M 90 76 C 96 62, 109 55, 124 55 C 110 60, 100 69, 95 84 Z',
    chinY: 191,
    jawY: 162,
    jawHalfWidth: 46,
    templeX: 76,
    earX: 75,
    earY: 124,
    neckHalfWidth: 25,
  },
  diamond: {
    path: 'M 81 102 C 82 64, 100 48, 128 48 C 156 48, 174 64, 175 102 C 181 118, 181 132, 174 148 C 167 166, 154 180, 141 188 C 135 191, 132 192, 128 192 C 124 192, 121 191, 115 188 C 102 180, 89 166, 82 148 C 75 132, 75 118, 81 102 Z',
    shadePath: 'M 161 58 C 171 70, 175 84, 175 102 C 181 118, 181 132, 174 148 C 167 166, 154 180, 141 188 L 128 192 L 128 185 C 145 181, 160 163, 166 138 C 169 116, 167 78, 161 58 Z',
    highlightPath: 'M 93 78 C 99 64, 111 56, 124 55 C 112 61, 102 70, 97 86 Z',
    chinY: 192,
    jawY: 156,
    jawHalfWidth: 40,
    templeX: 79,
    earX: 77,
    earY: 124,
    neckHalfWidth: 22,
  },
  round: {
    path: 'M 75 112 C 75 68, 96 50, 128 50 C 160 50, 181 68, 181 112 C 181 152, 167 176, 146 184 C 138 187, 133 188, 128 188 C 123 188, 118 187, 110 184 C 89 176, 75 152, 75 112 Z',
    shadePath: 'M 159 58 C 173 70, 181 89, 181 112 C 181 152, 167 176, 146 184 L 128 188 L 128 181 C 148 179, 165 161, 168 130 C 170 100, 167 74, 159 58 Z',
    highlightPath: 'M 90 80 C 97 66, 110 58, 124 57 C 110 62, 100 72, 95 88 Z',
    chinY: 188,
    jawY: 160,
    jawHalfWidth: 45,
    templeX: 75,
    earX: 74,
    earY: 124,
    neckHalfWidth: 24,
  },
  oblong: {
    path: 'M 81 106 C 81 62, 100 46, 128 46 C 156 46, 175 62, 175 106 L 174 148 C 173 168, 160 184, 144 191 C 137 194, 133 195, 128 195 C 123 195, 119 194, 112 191 C 96 184, 83 168, 82 148 Z',
    shadePath: 'M 157 54 C 169 66, 175 84, 175 106 L 174 148 C 173 168, 160 184, 144 191 L 128 195 L 128 188 C 145 184, 160 168, 162 144 L 163 102 C 163 80, 161 65, 157 54 Z',
    highlightPath: 'M 94 74 C 100 60, 112 53, 124 53 C 112 58, 102 67, 98 83 Z',
    chinY: 195,
    jawY: 162,
    jawHalfWidth: 40,
    templeX: 81,
    earX: 80,
    earY: 124,
    neckHalfWidth: 21,
  },
  triangle: {
    path: 'M 81 102 C 82 64, 100 49, 128 49 C 156 49, 174 64, 175 102 L 180 148 C 181 166, 169 179, 153 186 C 143 190, 136 191, 128 191 C 120 191, 113 190, 103 186 C 87 179, 75 166, 76 148 Z',
    shadePath: 'M 158 58 C 169 70, 174 84, 175 102 L 180 148 C 181 166, 169 179, 153 186 L 128 191 L 128 184 C 147 181, 166 168, 167 146 L 165 102 C 164 81, 162 67, 158 58 Z',
    highlightPath: 'M 94 78 C 100 64, 112 56, 125 56 C 113 61, 103 70, 98 86 Z',
    chinY: 191,
    jawY: 162,
    jawHalfWidth: 47,
    templeX: 80,
    earX: 78,
    earY: 124,
    neckHalfWidth: 25,
  },
  heart: {
    path: 'M 75 102 C 75 62, 96 47, 128 47 C 160 47, 181 62, 181 102 C 181 136, 169 166, 146 184 C 138 190, 133 192, 128 192 C 123 192, 118 190, 110 184 C 87 166, 75 136, 75 102 Z',
    shadePath: 'M 161 55 C 174 67, 181 83, 181 102 C 181 136, 169 166, 146 184 L 128 192 L 128 185 C 146 181, 162 161, 168 130 C 171 101, 168 72, 161 55 Z',
    highlightPath: 'M 89 75 C 96 61, 110 54, 124 54 C 110 59, 99 69, 94 84 Z',
    chinY: 192,
    jawY: 154,
    jawHalfWidth: 38,
    templeX: 75,
    earX: 75,
    earY: 123,
    neckHalfWidth: 22,
  },
  angular: {
    path: 'M 77 100 C 77 62, 97 48, 128 48 C 159 48, 179 62, 179 100 L 177 146 L 166 171 L 146 187 C 138 191, 133 192, 128 192 C 123 192, 118 191, 110 187 L 90 171 L 79 146 Z',
    shadePath: 'M 160 56 C 173 67, 179 82, 179 100 L 177 146 L 166 171 L 146 187 L 128 192 L 128 185 L 144 181 L 158 164 L 166 142 L 167 98 C 167 79, 164 65, 160 56 Z',
    highlightPath: 'M 91 75 C 97 62, 110 55, 124 55 C 111 60, 101 69, 96 84 Z',
    chinY: 192,
    jawY: 158,
    jawHalfWidth: 44,
    templeX: 77,
    earX: 76,
    earY: 124,
    neckHalfWidth: 24,
  },
};

function getOutlineWidth(weight: FaceRecipe['outlineWeight']): number {
  if (weight === 'thin') return 1.5;
  if (weight === 'bold') return 3.0;
  return 2.15;
}

function renderBackdrop(
  backdrop: BackdropStyleId,
  kitPrimary: string,
  kitSecondary: string,
  prefix: string
): { defs: string; layer: string } {
  if (backdrop === 'transparent') {
    return { defs: '', layer: '' };
  }
  if (backdrop === 'studio-light') {
    return {
      defs: `<radialGradient id="${prefix}-bg" cx="50%" cy="38%" r="68%">
        <stop offset="0%" stop-color="#FFFFFF"/>
        <stop offset="100%" stop-color="#E6EBF1"/>
      </radialGradient>`,
      layer: `<rect width="256" height="256" fill="url(#${prefix}-bg)"/>`,
    };
  }
  if (backdrop === 'pitch-dark') {
    return {
      defs: `<radialGradient id="${prefix}-bg" cx="50%" cy="34%" r="72%">
        <stop offset="0%" stop-color="#293548"/>
        <stop offset="100%" stop-color="#111827"/>
      </radialGradient>`,
      layer: `<rect width="256" height="256" fill="url(#${prefix}-bg)"/>
        <circle cx="128" cy="108" r="96" fill="#FFFFFF" opacity="0.03"/>`,
    };
  }
  if (backdrop === 'team-radial') {
    return {
      defs: `<radialGradient id="${prefix}-bg" cx="50%" cy="40%" r="72%">
        <stop offset="0%" stop-color="${kitPrimary}" stop-opacity="0.22"/>
        <stop offset="65%" stop-color="${kitPrimary}" stop-opacity="0.10"/>
        <stop offset="100%" stop-color="#0F172A" stop-opacity="0.16"/>
      </radialGradient>`,
      layer: `<rect width="256" height="256" fill="#F8FAFC"/>
        <rect width="256" height="256" fill="url(#${prefix}-bg)"/>
        <circle cx="128" cy="116" r="88" fill="none" stroke="${kitPrimary}" stroke-opacity="0.14" stroke-width="2"/>`,
    };
  }
  // card-stripes
  return {
    defs: `<linearGradient id="${prefix}-bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#EEF2F6"/>
      <stop offset="100%" stop-color="#DCE4EE"/>
    </linearGradient>`,
    layer: `<rect width="256" height="256" fill="url(#${prefix}-bg)"/>
      <g opacity="0.12" fill="${kitPrimary}">
        <polygon points="-20,256 64,-20 96,-20 12,256"/>
        <polygon points="150,256 234,-20 266,-20 182,256"/>
      </g>
      <polygon points="196,256 256,64 256,96 206,256" fill="${kitSecondary}" opacity="0.25"/>`,
  };
}

function renderBackHair(
  hairStyle: HairStyleId,
  hairBase: string,
  hairShadow: string,
  ink: string,
  sw: number
): string {
  switch (hairStyle) {
    case 'afro':
      return `<g data-layer="hair-back">
        <path d="M 55 126 C 46 84, 62 34, 128 30 C 194 34, 210 84, 201 126 C 196 140, 186 144, 178 136 L 78 136 C 70 144, 60 140, 55 126 Z"
          fill="${hairBase}" stroke="${ink}" stroke-width="${sw}"/>
        <path d="M 64 114 C 58 84, 70 46, 128 42 C 186 46, 198 84, 192 114" fill="none" stroke="${hairShadow}" stroke-width="5" opacity="0.45"/>
      </g>`;
    case 'short-dreads':
      return `<g data-layer="hair-back" fill="${hairShadow}" stroke="${ink}" stroke-width="${sw * 0.85}">
        <rect x="64" y="88" width="14" height="58" rx="7" transform="rotate(8 71 117)"/>
        <rect x="72" y="96" width="13" height="56" rx="6.5" transform="rotate(4 78 124)"/>
        <rect x="178" y="88" width="14" height="58" rx="7" transform="rotate(-8 185 117)"/>
        <rect x="171" y="96" width="13" height="56" rx="6.5" transform="rotate(-4 178 124)"/>
      </g>`;
    case 'box-braids':
      return `<g data-layer="hair-back" fill="${hairShadow}" stroke="${ink}" stroke-width="${sw * 0.8}">
        <rect x="67" y="94" width="10" height="62" rx="5" transform="rotate(6 72 125)"/>
        <rect x="75" y="102" width="10" height="58" rx="5" transform="rotate(2 80 131)"/>
        <rect x="179" y="94" width="10" height="62" rx="5" transform="rotate(-6 184 125)"/>
        <rect x="171" y="102" width="10" height="58" rx="5" transform="rotate(-2 176 131)"/>
      </g>`;
    case 'messy-waves':
      return `<g data-layer="hair-back">
        <path d="M 70 116 C 65 80, 82 40, 128 38 C 174 40, 191 80, 186 116 C 184 130, 178 134, 174 128 L 82 128 C 78 134, 72 130, 70 116 Z"
          fill="${hairShadow}" stroke="${ink}" stroke-width="${sw}"/>
      </g>`;
    case 'middle-part':
      return `<g data-layer="hair-back">
        <path d="M 69 124 C 66 82, 82 40, 128 39 C 174 40, 190 82, 187 124 C 186 135, 178 138, 174 132 L 82 132 C 78 138, 70 135, 69 124 Z"
          fill="${hairShadow}" stroke="${ink}" stroke-width="${sw}"/>
      </g>`;
    default:
      return '';
  }
}

function renderKitAndNeck(
  recipe: FaceRecipe,
  geo: HeadGeometry,
  ink: string,
  sw: number
): string {
  const skin = getSkinPalette(recipe.skinTone);
  const { kitStyle, kitPrimary, kitSecondary, celShading } = recipe;
  const nw = geo.neckHalfWidth;
  const neckLeft = 128 - nw;
  const neckRight = 128 + nw;

  const neckLayer = `
    <g data-layer="neck">
      <path d="M ${neckLeft} 170 L ${neckLeft - 3} 206 C ${neckLeft - 3} 220, ${neckRight + 3} 220, ${neckRight + 3} 206 L ${neckRight} 170 Z"
        fill="${skin.base}" stroke="${ink}" stroke-width="${sw}"/>
      ${
        celShading
          ? `<path d="M ${neckLeft + 1} 172 L ${neckRight - 1} 172 L ${neckRight + 1} 195 C 142 204, 114 204, ${neckLeft - 1} 195 Z"
              fill="${skin.deepShadow}" opacity="0.45"/>
             <path d="M ${neckRight - 6} 178 L ${neckRight + 1} 208 L ${neckRight - 10} 211 Z"
              fill="${skin.shadow}" opacity="0.4"/>`
          : ''
      }
      <path d="M 106 208 Q 128 214 150 208" fill="none" stroke="${skin.deepShadow}" stroke-width="1.3" opacity="0.55" stroke-linecap="round"/>
    </g>
  `;

  let kitLayer = '';
  if (kitStyle === 'fighter-bare') {
    kitLayer = `
      <g data-layer="kit">
        <!-- Sculpted athletic fighter traps, shoulders & upper chest -->
        <path d="M 28 256 C 32 222, 52 204, 86 196 C 95 193, 102 189, ${neckLeft - 1} 187 L ${neckRight + 1} 187 C 154 189, 161 193, 170 196 C 204 204, 224 222, 228 256 Z"
          fill="${skin.base}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        ${
          celShading
            ? `<!-- Right shoulder & deltoid cel shadow -->
               <path d="M 176 200 C 206 208, 224 225, 228 256 L 194 256 C 191 234, 184 214, 176 200 Z" fill="${skin.shadow}" opacity="0.62"/>
               <!-- Left deltoid top highlight -->
               <path d="M 48 222 C 62 208, 82 202, 98 198 C 84 207, 68 215, 56 229 Z" fill="${skin.highlight}" opacity="0.52"/>
               <!-- Subtle under-chin & neck shadow onto chest -->
               <path d="M ${neckLeft - 2} 188 L ${neckRight + 2} 188 L ${neckRight + 4} 204 C 142 213, 114 213, ${neckLeft - 4} 204 Z" fill="${skin.deepShadow}" opacity="0.28"/>`
            : ''
        }
        <!-- Trapezius & sternocleidomastoid definition -->
        <path d="M 105 194 L 116 213 M 151 194 L 140 213" stroke="${skin.deepShadow}" stroke-width="1.5" stroke-linecap="round" opacity="0.52"/>
        <!-- Clavicles / Collarbones -->
        <path d="M 74 215 Q 99 209, 121 217" fill="none" stroke="${ink}" stroke-width="1.45" stroke-linecap="round" opacity="0.62"/>
        <path d="M 182 215 Q 157 209, 135 217" fill="none" stroke="${ink}" stroke-width="1.45" stroke-linecap="round" opacity="0.62"/>
        <!-- Upper pectoral & deltoid separation lines -->
        <path d="M 65 256 C 68 242, 74 233, 83 227" fill="none" stroke="${ink}" stroke-width="1.65" stroke-linecap="round" opacity="0.55"/>
        <path d="M 191 256 C 188 242, 182 233, 173 227" fill="none" stroke="${ink}" stroke-width="1.65" stroke-linecap="round" opacity="0.55"/>
        <path d="M 86 245 Q 108 250, 124 242 M 170 245 Q 148 250, 132 242" fill="none" stroke="${skin.deepShadow}" stroke-width="1.8" stroke-linecap="round" opacity="0.58"/>
        <line x1="128" y1="224" x2="128" y2="248" stroke="${skin.deepShadow}" stroke-width="1.4" stroke-linecap="round" opacity="0.45"/>
      </g>
    `;
  } else if (kitStyle === 'fighter-rashguard') {
    kitLayer = `
      <g data-layer="kit">
        <!-- Athletic compression MMA/BJJ rashguard -->
        <path d="M 28 256 C 32 221, 56 204, 96 195 L 99 186 C 114 195, 142 195, 157 186 L 160 195 C 200 204, 224 221, 228 256 Z"
          fill="${kitPrimary}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <!-- Raglan shoulder contrast panels -->
        <path d="M 28 256 C 32 221, 56 204, 96 195 L 78 256 Z" fill="${kitSecondary}" opacity="0.22"/>
        <path d="M 228 256 C 224 221, 200 204, 160 195 L 178 256 Z" fill="${kitSecondary}" opacity="0.22"/>
        <!-- Ergonomic compression seams -->
        <path d="M 96 195 L 76 256 M 160 195 L 180 256" stroke="${kitSecondary}" stroke-width="2.4" stroke-linecap="round" opacity="0.9"/>
        <path d="M 97 190 C 114 200, 142 200, 159 190" fill="none" stroke="${kitSecondary}" stroke-width="4" stroke-linecap="round"/>
        <path d="M 99 186 C 114 195, 142 195, 157 186" fill="none" stroke="${ink}" stroke-width="${sw}"/>
        <!-- Chest compression contour -->
        <path d="M 88 232 Q 128 242, 168 232" fill="none" stroke="${kitSecondary}" stroke-width="1.8" opacity="0.65" stroke-linecap="round"/>
        ${celShading ? `<path d="M 178 202 C 206 212, 224 228, 228 256 L 196 256 C 192 234, 185 216, 178 202 Z" fill="#000000" opacity="0.18"/>` : ''}
      </g>
    `;
  } else if (kitStyle === 'fighter-gi') {
    kitLayer = `
      <g data-layer="kit">
        <!-- Bare upper chest inside gi V-opening -->
        <path d="M 92 194 L 164 194 L 154 256 L 102 256 Z" fill="${skin.base}"/>
        <path d="M 108 214 Q 128 218, 148 214" fill="none" stroke="${skin.deepShadow}" stroke-width="1.35" opacity="0.55" stroke-linecap="round"/>
        <!-- Left & right martial arts gi shoulders -->
        <path d="M 28 256 C 32 221, 56 204, 96 194 L 136 256 Z" fill="${kitPrimary}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M 228 256 C 224 221, 200 204, 160 194 L 120 256 L 228 256 Z" fill="${kitPrimary}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        ${celShading ? `<path d="M 176 202 C 206 212, 224 228, 228 256 L 194 256 C 190 234, 184 216, 176 202 Z" fill="#000000" opacity="0.14"/>` : ''}
        <!-- Thick overlapping gi lapels -->
        <path d="M 88 195 L 101 193 L 146 256 L 130 256 Z" fill="${kitSecondary}" stroke="${ink}" stroke-width="${sw * 0.9}" stroke-linejoin="round"/>
        <path d="M 168 195 L 155 193 L 114 256 L 130 256 Z" fill="${kitSecondary}" stroke="${ink}" stroke-width="${sw * 0.9}" stroke-linejoin="round"/>
        <!-- Lapel stitching lines -->
        <line x1="95" y1="196" x2="136" y2="254" stroke="${kitPrimary}" stroke-width="1.1" stroke-dasharray="3 2" opacity="0.7"/>
        <line x1="161" y1="196" x2="122" y2="254" stroke="${kitPrimary}" stroke-width="1.1" stroke-dasharray="3 2" opacity="0.7"/>
      </g>
    `;
  } else if (kitStyle === 'fighter-walkout') {
    kitLayer = `
      <g data-layer="kit">
        <!-- Bare muscular shoulders under walkout vest -->
        <path d="M 32 256 C 36 222, 58 205, 96 196 L 160 196 C 198 205, 220 222, 224 256 Z"
          fill="${skin.base}" stroke="${ink}" stroke-width="${sw}"/>
        ${celShading ? `<path d="M 180 204 C 204 214, 220 230, 224 256 L 196 256 C 192 234, 186 218, 180 204 Z" fill="${skin.shadow}" opacity="0.58"/>` : ''}
        <!-- Sleeveless walkout hoodie/vest -->
        <path d="M 68 202 C 80 195, 92 191, 98 189 L 128 228 L 158 189 C 164 191, 176 195, 188 202 C 184 226, 190 242, 196 256 L 60 256 C 66 242, 72 226, 68 202 Z"
          fill="${kitPrimary}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <!-- Hood collar roll & accent trim -->
        <path d="M 94 191 L 128 232 L 162 191" fill="none" stroke="${kitSecondary}" stroke-width="5.5" stroke-linejoin="round"/>
        <path d="M 98 189 L 128 228 L 158 189" fill="none" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <line x1="128" y1="228" x2="128" y2="256" stroke="${kitSecondary}" stroke-width="2.4"/>
      </g>
    `;
  } else if (kitStyle === 'basketball-tank') {
    kitLayer = `
      <g data-layer="kit">
        <!-- Bare athletic shoulders -->
        <path d="M 38 256 C 42 224, 62 206, 98 198 L 158 198 C 194 206, 214 224, 218 256 Z"
          fill="${skin.base}" stroke="${ink}" stroke-width="${sw}"/>
        ${celShading ? `<path d="M 178 206 C 202 216, 214 232, 218 256 L 192 256 C 190 236, 184 220, 174 209 Z" fill="${skin.shadow}" opacity="0.55"/>` : ''}
        <!-- Tank body & straps -->
        <path d="M 74 204 L 96 198 C 102 224, 154 224, 160 198 L 182 204 C 178 228, 186 242, 192 256 L 64 256 C 70 242, 78 228, 74 204 Z"
          fill="${kitPrimary}" stroke="${ink}" stroke-width="${sw}"/>
        <path d="M 96 198 C 102 224, 154 224, 160 198" fill="none" stroke="${kitSecondary}" stroke-width="5.5" stroke-linecap="round"/>
        <path d="M 74 204 C 76 226, 70 242, 64 256" fill="none" stroke="${kitSecondary}" stroke-width="4"/>
        <path d="M 182 204 C 180 226, 186 242, 192 256" fill="none" stroke="${kitSecondary}" stroke-width="4"/>
        <path d="M 96 198 C 102 224, 154 224, 160 198" fill="none" stroke="${ink}" stroke-width="${sw}"/>
      </g>
    `;
  } else if (kitStyle === 'vneck-jersey') {
    kitLayer = `
      <g data-layer="kit">
        <path d="M 32 256 C 36 222, 60 205, 99 197 L 128 224 L 157 197 C 196 205, 220 222, 224 256 Z"
          fill="${kitPrimary}" stroke="${ink}" stroke-width="${sw}"/>
        ${celShading ? `<path d="M 176 204 C 204 214, 220 230, 224 256 L 194 256 C 190 236, 184 218, 176 204 Z" fill="#000000" opacity="0.16"/>` : ''}
        <path d="M 96 197 L 128 227 L 160 197" fill="none" stroke="${kitSecondary}" stroke-width="6.5" stroke-linejoin="round"/>
        <path d="M 99 197 L 128 224 L 157 197" fill="none" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <!-- Shoulder accents -->
        <path d="M 52 214 L 78 205" stroke="${kitSecondary}" stroke-width="4" stroke-linecap="round" opacity="0.9"/>
        <path d="M 204 214 L 178 205" stroke="${kitSecondary}" stroke-width="4" stroke-linecap="round" opacity="0.9"/>
      </g>
    `;
  } else if (kitStyle === 'striped-kit') {
    kitLayer = `
      <g data-layer="kit">
        <defs>
          <clipPath id="kit-clip-${recipe.faceShape}">
            <path d="M 32 256 C 36 222, 60 205, 99 197 C 110 214, 146 214, 157 197 C 196 205, 220 222, 224 256 Z"/>
          </clipPath>
        </defs>
        <path d="M 32 256 C 36 222, 60 205, 99 197 C 110 214, 146 214, 157 197 C 196 205, 220 222, 224 256 Z"
          fill="${kitPrimary}"/>
        <g clip-path="url(#kit-clip-${recipe.faceShape})">
          <rect x="64" y="192" width="18" height="68" fill="${kitSecondary}" opacity="0.92"/>
          <rect x="102" y="192" width="18" height="68" fill="${kitSecondary}" opacity="0.92"/>
          <rect x="136" y="192" width="18" height="68" fill="${kitSecondary}" opacity="0.92"/>
          <rect x="174" y="192" width="18" height="68" fill="${kitSecondary}" opacity="0.92"/>
          ${celShading ? `<path d="M 176 200 L 228 200 L 228 260 L 194 260 Z" fill="#000000" opacity="0.16"/>` : ''}
        </g>
        <path d="M 98 197 C 110 216, 146 216, 158 197" fill="none" stroke="${kitSecondary}" stroke-width="5.5"/>
        <path d="M 32 256 C 36 222, 60 205, 99 197 C 110 214, 146 214, 157 197 C 196 205, 220 222, 224 256 Z"
          fill="none" stroke="${ink}" stroke-width="${sw}"/>
      </g>
    `;
  } else if (kitStyle === 'collar-polo') {
    kitLayer = `
      <g data-layer="kit">
        <path d="M 32 256 C 36 222, 60 205, 99 197 L 128 216 L 157 197 C 196 205, 220 222, 224 256 Z"
          fill="${kitPrimary}" stroke="${ink}" stroke-width="${sw}"/>
        ${celShading ? `<path d="M 176 204 C 204 214, 220 230, 224 256 L 194 256 C 190 236, 184 218, 176 204 Z" fill="#000000" opacity="0.16"/>` : ''}
        <!-- Collar flaps -->
        <path d="M 96 196 L 128 218 L 110 224 L 88 208 Z" fill="${kitSecondary}" stroke="${ink}" stroke-width="${sw * 0.9}" stroke-linejoin="round"/>
        <path d="M 160 196 L 128 218 L 146 224 L 168 208 Z" fill="${kitSecondary}" stroke="${ink}" stroke-width="${sw * 0.9}" stroke-linejoin="round"/>
        <!-- Placket -->
        <line x1="128" y1="218" x2="128" y2="246" stroke="${ink}" stroke-width="${sw * 0.85}"/>
        <circle cx="128" cy="230" r="2.2" fill="${kitSecondary}" stroke="${ink}" stroke-width="1"/>
        <circle cx="128" cy="240" r="2.2" fill="${kitSecondary}" stroke="${ink}" stroke-width="1"/>
      </g>
    `;
  } else if (kitStyle === 'training-zip') {
    kitLayer = `
      <g data-layer="kit">
        <path d="M 32 256 C 36 220, 62 204, 96 196 L 98 184 L 128 196 L 158 184 L 160 196 C 194 204, 220 220, 224 256 Z"
          fill="${kitPrimary}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M 97 194 L 128 214 L 159 194" fill="none" stroke="${kitSecondary}" stroke-width="4" stroke-linejoin="round"/>
        <line x1="128" y1="214" x2="128" y2="256" stroke="${kitSecondary}" stroke-width="3"/>
        <line x1="128" y1="214" x2="128" y2="256" stroke="${ink}" stroke-width="1.2"/>
        <rect x="125" y="218" width="6" height="9" rx="2" fill="${kitSecondary}" stroke="${ink}" stroke-width="1.2"/>
        ${celShading ? `<path d="M 176 202 C 204 212, 220 228, 224 256 L 194 256 C 190 236, 184 216, 176 202 Z" fill="#000000" opacity="0.18"/>` : ''}
      </g>
    `;
  } else {
    // crew-jersey
    kitLayer = `
      <g data-layer="kit">
        <path d="M 32 256 C 36 222, 60 205, 99 197 C 110 214, 146 214, 157 197 C 196 205, 220 222, 224 256 Z"
          fill="${kitPrimary}" stroke="${ink}" stroke-width="${sw}"/>
        ${celShading ? `<path d="M 176 204 C 204 214, 220 230, 224 256 L 194 256 C 190 236, 184 218, 176 204 Z" fill="#000000" opacity="0.16"/>` : ''}
        <path d="M 97 197 C 109 217, 147 217, 159 197" fill="none" stroke="${kitSecondary}" stroke-width="6" stroke-linecap="round"/>
        <path d="M 99 197 C 110 214, 146 214, 157 197" fill="none" stroke="${ink}" stroke-width="${sw}"/>
        <!-- Side panel seam -->
        <path d="M 68 256 L 76 226" stroke="${kitSecondary}" stroke-width="3" opacity="0.55" stroke-linecap="round"/>
        <path d="M 188 256 L 180 226" stroke="${kitSecondary}" stroke-width="3" opacity="0.55" stroke-linecap="round"/>
      </g>
    `;
  }

  return `${neckLayer}${kitLayer}`;
}

function renderEars(
  geo: HeadGeometry,
  skinBase: string,
  skinShadow: string,
  earInner: string,
  ink: string,
  sw: number
): string {
  const lx = geo.earX;
  const rx = 256 - geo.earX;
  const ey = geo.earY;
  return `
    <g data-layer="ears">
      <!-- Left Ear -->
      <path d="M ${lx + 2} ${ey - 13} C ${lx - 9} ${ey - 14}, ${lx - 11} ${ey - 2}, ${lx - 8} ${ey + 9} C ${lx - 6} ${ey + 16}, ${lx - 1} ${ey + 18}, ${lx + 3} ${ey + 14} Z"
        fill="${skinBase}" stroke="${ink}" stroke-width="${sw}"/>
      <path d="M ${lx - 1} ${ey - 7} C ${lx - 6} ${ey - 5}, ${lx - 6} ${ey + 6}, ${lx - 1} ${ey + 9}"
        fill="none" stroke="${earInner}" stroke-width="2.1" stroke-linecap="round"/>
      <!-- Right Ear -->
      <path d="M ${rx - 2} ${ey - 13} C ${rx + 9} ${ey - 14}, ${rx + 11} ${ey - 2}, ${rx + 8} ${ey + 9} C ${rx + 6} ${ey + 16}, ${rx + 1} ${ey + 18}, ${rx - 3} ${ey + 14} Z"
        fill="${skinShadow}" stroke="${ink}" stroke-width="${sw}"/>
      <path d="M ${rx + 1} ${ey - 7} C ${rx + 6} ${ey - 5}, ${rx + 6} ${ey + 6}, ${rx + 1} ${ey + 9}"
        fill="none" stroke="${earInner}" stroke-width="2.1" stroke-linecap="round"/>
    </g>
  `;
}

function renderEyes(
  style: EyeStyleId,
  eyeColorId: FaceRecipe['eyeColor'],
  skinShadow: string,
  eyeSpacing: number,
  ink: string,
  sw: number
): string {
  const palette = getEyePalette(eyeColorId);
  const lx = 104 - eyeSpacing;
  const rx = 152 + eyeSpacing;
  const cy = 118;

  // Eye shape parameters
  let rxW = 11.5;
  let ryH = 5.6;
  let tilt = 0; // degrees (left eye; right is mirrored)
  let lidDrop = 0; // hooded upper eyelid coverage
  let lowerWeight = 0.7;
  let irisR = 4.6;
  let creaseStyle: 'standard' | 'monolid' | 'low-taper' = 'standard';
  let innerEpicanthic = false;

  switch (style) {
    case 'athletic':
      rxW = 11.5; ryH = 5.8; tilt = -2; lidDrop = 0.5; irisR = 4.6;
      break;
    case 'focused':
      rxW = 12; ryH = 4.8; tilt = 4; lidDrop = 1.6; irisR = 4.5;
      break;
    case 'sharp':
      rxW = 12.5; ryH = 4.6; tilt = -6; lidDrop = 1.2; irisR = 4.4;
      break;
    case 'monolid-classic':
      rxW = 12.4; ryH = 4.2; tilt = -3; lidDrop = 1.3; irisR = 4.3; lowerWeight = 0.55;
      creaseStyle = 'monolid'; innerEpicanthic = true;
      break;
    case 'monolid-sharp':
      rxW = 13.0; ryH = 3.7; tilt = -7; lidDrop = 1.5; irisR = 4.0; lowerWeight = 0.65;
      creaseStyle = 'monolid'; innerEpicanthic = true;
      break;
    case 'monolid-relaxed':
      rxW = 12.2; ryH = 3.9; tilt = -1; lidDrop = 1.9; irisR = 4.1; lowerWeight = 0.45;
      creaseStyle = 'monolid'; innerEpicanthic = true;
      break;
    case 'tapered-almond':
      rxW = 12.6; ryH = 4.6; tilt = -5; lidDrop = 0.9; irisR = 4.4; lowerWeight = 0.6;
      creaseStyle = 'low-taper'; innerEpicanthic = true;
      break;
    case 'phoenix-focused':
      rxW = 13.2; ryH = 4.1; tilt = -9; lidDrop = 1.2; irisR = 4.2; lowerWeight = 0.75;
      creaseStyle = 'low-taper'; innerEpicanthic = true;
      break;
    case 'wide':
      rxW = 11.5; ryH = 6.8; tilt = 0; lidDrop = 0; irisR = 5.0;
      break;
    case 'relaxed':
      rxW = 11.5; ryH = 5.1; tilt = -3; lidDrop = 1.8; lowerWeight = 0.5; irisR = 4.4;
      break;
    case 'hooded':
      rxW = 11.8; ryH = 5.0; tilt = 2; lidDrop = 2.4; irisR = 4.5;
      break;
    case 'confident':
      rxW = 12.2; ryH = 4.4; tilt = -3; lidDrop = 1.8; irisR = 4.2;
      break;
    case 'intense':
      rxW = 11.8; ryH = 5.2; tilt = 6; lidDrop = 1.4; lowerWeight = 1.1; irisR = 4.6;
      break;
    case 'almond':
      rxW = 12; ryH = 5.3; tilt = -4; lidDrop = 0.6; irisR = 4.5;
      break;
    case 'narrow':
      rxW = 12.6; ryH = 3.9; tilt = -2; lidDrop = 1.2; irisR = 3.9;
      break;
  }

  const renderSingleEye = (cx: number, isLeft: boolean) => {
    const dir = isLeft ? 1 : -1;
    const rot = tilt * dir;
    const clipId = `eye-clip-${isLeft ? 'l' : 'r'}-${style}`;

    // Slightly straighter lower lid and crisp tapered inner corner for monolid / Asian eye variants
    const innerX = isLeft ? cx + rxW : cx - rxW;
    const outerX = isLeft ? cx - rxW : cx + rxW;
    const scleraPath = innerEpicanthic
      ? `M ${outerX} ${cy - 0.3} Q ${cx} ${cy - ryH * 1.55}, ${innerX} ${cy + 1.3} Q ${cx} ${cy + ryH * 1.1}, ${outerX} ${cy - 0.3} Z`
      : `M ${cx - rxW} ${cy + 0.5} Q ${cx} ${cy - ryH * 1.65}, ${cx + rxW} ${cy + 0.5} Q ${cx} ${cy + ryH * 1.35}, ${cx - rxW} ${cy + 0.5} Z`;

    const upperLidPath = innerEpicanthic
      ? `M ${outerX - dir * 1.0} ${cy - 0.4} Q ${cx} ${cy - ryH * 1.6 + lidDrop * 0.5}, ${innerX + dir * 0.9} ${cy + 1.5}`
      : `M ${cx - rxW - 0.6} ${cy + 0.5} Q ${cx} ${cy - ryH * 1.7 + lidDrop * 0.6}, ${cx + rxW + 0.6} ${cy + 0.5}`;

    const creaseMarkup =
      creaseStyle === 'monolid'
        ? `<!-- Subtle clean monolid upper contour shade -->
           <path d="M ${cx - rxW * 0.65} ${cy - ryH * 1.15} Q ${cx} ${cy - ryH * 1.55}, ${cx + rxW * 0.65} ${cy - ryH * 1.05}" fill="none" stroke="${skinShadow}" stroke-width="0.95" stroke-linecap="round" opacity="0.38"/>`
        : creaseStyle === 'low-taper'
          ? `<!-- Low tapered inner-to-outer crease -->
             <path d="M ${outerX + dir * 2.5} ${cy - ryH - 0.8} Q ${cx} ${cy - ryH * 1.65}, ${innerX - dir * 3.5} ${cy - ryH * 0.25}" fill="none" stroke="${skinShadow}" stroke-width="1.15" stroke-linecap="round" opacity="0.62"/>`
          : `<!-- Upper eyelid crease -->
             <path d="M ${cx - rxW * 0.85} ${cy - ryH - 1.6} Q ${cx} ${cy - ryH * 1.85 - 1.4}, ${cx + rxW * 0.85} ${cy - ryH - 1.2}" fill="none" stroke="${skinShadow}" stroke-width="1.35" stroke-linecap="round" opacity="0.85"/>`;

    return `
      <g transform="rotate(${rot} ${cx} ${cy})">
        <defs>
          <clipPath id="${clipId}">
            <path d="${scleraPath}"/>
          </clipPath>
        </defs>
        <!-- Sclera -->
        <path d="${scleraPath}" fill="#F8FAFC"/>
        <!-- Iris, Pupil & Catchlight clipped inside sclera -->
        <g clip-path="url(#${clipId})">
          <circle cx="${cx}" cy="${cy - 0.2}" r="${irisR}" fill="${palette.iris}" stroke="${palette.ring}" stroke-width="1.1"/>
          <circle cx="${cx}" cy="${cy - 0.2}" r="${irisR * 0.48}" fill="#0F172A"/>
          <!-- Upper lid cast shadow -->
          <rect x="${cx - rxW - 2}" y="${cy - ryH * 2}" width="${rxW * 2 + 4}" height="${ryH + lidDrop + 1.2}" fill="#0F172A" opacity="0.16"/>
          <!-- Specular catchlight -->
          <circle cx="${cx - 1.6}" cy="${cy - 1.5}" r="1.35" fill="#FFFFFF"/>
          <circle cx="${cx + 1.5}" cy="${cy + 1.1}" r="0.6" fill="#FFFFFF" opacity="0.7"/>
        </g>
        <!-- Crisp upper lashline & lower lid contour -->
        <path d="${upperLidPath}" fill="none" stroke="${ink}" stroke-width="${Math.max(2.1, sw + 0.35)}" stroke-linecap="round"/>
        <path d="M ${cx - rxW * 0.72} ${cy + ryH * 0.72} Q ${cx} ${cy + ryH * 1.1}, ${cx + rxW * 0.72} ${cy + ryH * 0.72}"
          fill="none" stroke="${ink}" stroke-width="${lowerWeight}" opacity="0.48" stroke-linecap="round"/>
        ${creaseMarkup}
      </g>
    `;
  };

  return `<g data-layer="eyes">${renderSingleEye(lx, true)}${renderSingleEye(rx, false)}</g>`;
}

function renderBrows(
  style: BrowStyleId,
  hairColorId: FaceRecipe['hairColor'],
  eyeSpacing: number,
  browHeight: number,
  ink: string
): string {
  const hair = getHairPalette(hairColorId);
  // Keep brows readable even on platinum/bleached-tips hairstyles
  const browFill =
    hairColorId === 'platinum'
      ? '#9A917E'
      : hairColorId === 'silver-tint'
        ? '#58626E'
        : hair.base;
  const lx = 104 - eyeSpacing;
  const rx = 152 + eyeSpacing;
  const by = 104 + browHeight;

  const drawPair = (leftD: string, rightD: string, extra = '') => `
    <g data-layer="brows" fill="${browFill}" stroke="${ink}" stroke-width="0.9" stroke-linejoin="round">
      <path d="${leftD}"/>
      <path d="${rightD}"/>
      ${extra}
    </g>
  `;

  switch (style) {
    case 'thick':
      return drawPair(
        `M ${lx - 15} ${by + 2} C ${lx - 6} ${by - 5}, ${lx + 6} ${by - 5}, ${lx + 15} ${by - 1} L ${lx + 14} ${by + 5} C ${lx + 5} ${by + 2}, ${lx - 6} ${by + 2}, ${lx - 15} ${by + 5} Z`,
        `M ${rx + 15} ${by + 2} C ${rx + 6} ${by - 5}, ${rx - 6} ${by - 5}, ${rx - 15} ${by - 1} L ${rx - 14} ${by + 5} C ${rx - 5} ${by + 2}, ${rx + 6} ${by + 2}, ${rx + 15} ${by + 5} Z`
      );
    case 'arched':
      return drawPair(
        `M ${lx - 15} ${by + 3} Q ${lx - 1} ${by - 7}, ${lx + 14} ${by + 1} L ${lx + 13} ${by + 4} Q ${lx - 1} ${by - 2}, ${lx - 14} ${by + 5} Z`,
        `M ${rx + 15} ${by + 3} Q ${rx + 1} ${by - 7}, ${rx - 14} ${by + 1} L ${rx - 13} ${by + 4} Q ${rx + 1} ${by - 2}, ${rx + 14} ${by + 5} Z`
      );
    case 'angled':
      return drawPair(
        `M ${lx - 15} ${by} L ${lx + 1} ${by - 3} L ${lx + 15} ${by + 2} L ${lx + 14} ${by + 6} L ${lx} ${by + 2} L ${lx - 14} ${by + 4} Z`,
        `M ${rx + 15} ${by} L ${rx - 1} ${by - 3} L ${rx - 15} ${by + 2} L ${rx - 14} ${by + 6} L ${rx} ${by + 2} L ${rx + 14} ${by + 4} Z`
      );
    case 'flat':
      return drawPair(
        `M ${lx - 15} ${by + 1} L ${lx + 15} ${by + 1} L ${lx + 14} ${by + 5} L ${lx - 14} ${by + 5} Z`,
        `M ${rx + 15} ${by + 1} L ${rx - 15} ${by + 1} L ${rx - 14} ${by + 5} L ${rx + 14} ${by + 5} Z`
      );
    case 'scarred':
      return drawPair(
        `M ${lx - 15} ${by + 2} Q ${lx} ${by - 4}, ${lx + 14} ${by} L ${lx + 13} ${by + 4.5} Q ${lx} ${by + 1}, ${lx - 14} ${by + 4.5} Z`,
        `M ${rx + 15} ${by + 2} L ${rx + 5} ${by - 2} L ${rx + 3} ${by + 3} L ${rx + 14} ${by + 4.5} Z M ${rx} ${by - 2} L ${rx - 14} ${by} L ${rx - 13} ${by + 4.5} L ${rx - 2} ${by + 3} Z`
      );
    case 'bushy':
      return drawPair(
        `M ${lx - 16} ${by + 2} C ${lx - 8} ${by - 6}, ${lx + 8} ${by - 6}, ${lx + 16} ${by - 1} L ${lx + 15} ${by + 6} C ${lx + 6} ${by + 4}, ${lx - 8} ${by + 4}, ${lx - 16} ${by + 6} Z`,
        `M ${rx + 16} ${by + 2} C ${rx + 8} ${by - 6}, ${rx - 8} ${by - 6}, ${rx - 16} ${by - 1} L ${rx - 15} ${by + 6} C ${rx - 6} ${by + 4}, ${rx + 8} ${by + 4}, ${rx + 16} ${by + 6} Z`
      );
    case 'thin':
      return drawPair(
        `M ${lx - 14} ${by + 2} Q ${lx} ${by - 3}, ${lx + 14} ${by + 1} L ${lx + 13} ${by + 3.2} Q ${lx} ${by - 0.5}, ${lx - 13} ${by + 4} Z`,
        `M ${rx + 14} ${by + 2} Q ${rx} ${by - 3}, ${rx - 14} ${by + 1} L ${rx - 13} ${by + 3.2} Q ${rx} ${by - 0.5}, ${rx + 13} ${by + 4} Z`
      );
    default: // straight
      return drawPair(
        `M ${lx - 15} ${by + 2} C ${lx - 5} ${by - 3}, ${lx + 6} ${by - 3}, ${lx + 15} ${by} L ${lx + 14} ${by + 4.5} C ${lx + 5} ${by + 2}, ${lx - 5} ${by + 2}, ${lx - 14} ${by + 4.5} Z`,
        `M ${rx + 15} ${by + 2} C ${rx + 5} ${by - 3}, ${rx - 6} ${by - 3}, ${rx - 15} ${by} L ${rx - 14} ${by + 4.5} C ${rx - 5} ${by + 2}, ${rx + 5} ${by + 2}, ${rx + 14} ${by + 4.5} Z`
      );
  }
}

function renderNose(
  style: NoseStyleId,
  skinShadow: string,
  skinDeepShadow: string,
  skinHighlight: string,
  ink: string
): string {
  const cx = 128;
  switch (style) {
    case 'broad':
      return `<g data-layer="nose">
        <path d="M ${cx + 2} 118 L ${cx + 7} 142 C ${cx + 9} 146, ${cx + 3} 149, ${cx} 149 L ${cx - 8} 147 C ${cx - 3} 145, ${cx + 1} 142, ${cx + 2} 118 Z" fill="${skinShadow}" opacity="0.72"/>
        <path d="M ${cx - 10} 143 C ${cx - 11} 147, ${cx - 6} 149, ${cx} 149 C ${cx + 6} 149, ${cx + 11} 147, ${cx + 10} 143" fill="none" stroke="${ink}" stroke-width="1.8" stroke-linecap="round"/>
        <ellipse cx="${cx - 5.5}" cy="145.5" rx="2.2" ry="1.2" fill="${skinDeepShadow}"/>
        <ellipse cx="${cx + 5.5}" cy="145.5" rx="2.2" ry="1.2" fill="${skinDeepShadow}"/>
        <line x1="${cx - 1}" y1="124" x2="${cx - 1}" y2="139" stroke="${skinHighlight}" stroke-width="2.2" stroke-linecap="round" opacity="0.65"/>
      </g>`;
    case 'narrow':
      return `<g data-layer="nose">
        <path d="M ${cx + 1} 117 L ${cx + 4} 143 L ${cx} 148 L ${cx - 4} 146 Z" fill="${skinShadow}" opacity="0.65"/>
        <path d="M ${cx - 5.5} 144 C ${cx - 4} 147.5, ${cx + 4} 147.5, ${cx + 5.5} 144" fill="none" stroke="${ink}" stroke-width="1.7" stroke-linecap="round"/>
        <path d="M ${cx + 2} 120 L ${cx + 3.5} 140" fill="none" stroke="${skinDeepShadow}" stroke-width="1.2" opacity="0.55" stroke-linecap="round"/>
        <line x1="${cx - 0.8}" y1="122" x2="${cx - 0.8}" y2="140" stroke="${skinHighlight}" stroke-width="1.8" stroke-linecap="round" opacity="0.7"/>
      </g>`;
    case 'button':
      return `<g data-layer="nose">
        <path d="M ${cx + 1} 124 L ${cx + 5} 141 C ${cx + 5} 145, ${cx - 4} 146, ${cx - 5} 143 Z" fill="${skinShadow}" opacity="0.6"/>
        <path d="M ${cx - 6.5} 142 C ${cx - 5} 146, ${cx + 5} 146, ${cx + 6.5} 142" fill="none" stroke="${ink}" stroke-width="1.75" stroke-linecap="round"/>
        <circle cx="${cx - 0.5}" cy="139" r="2.2" fill="${skinHighlight}" opacity="0.6"/>
      </g>`;
    case 'aquiline':
      return `<g data-layer="nose">
        <path d="M ${cx + 1} 115 L ${cx + 6} 135 L ${cx + 4.5} 146 L ${cx - 2} 149 L ${cx - 5} 146 L ${cx + 1} 141 Z" fill="${skinShadow}" opacity="0.72"/>
        <path d="M ${cx + 1.5} 117 L ${cx + 5} 134 L ${cx + 3} 143" fill="none" stroke="${ink}" stroke-width="1.35" opacity="0.55" stroke-linecap="round"/>
        <path d="M ${cx - 7} 144 C ${cx - 4} 148, ${cx} 150, ${cx} 150 C ${cx} 150, ${cx + 4} 148, ${cx + 7} 144" fill="none" stroke="${ink}" stroke-width="1.85" stroke-linecap="round"/>
        <line x1="${cx - 1}" y1="120" x2="${cx - 0.5}" y2="140" stroke="${skinHighlight}" stroke-width="2" stroke-linecap="round" opacity="0.7"/>
      </g>`;
    case 'defined':
      return `<g data-layer="nose">
        <path d="M ${cx + 1.5} 118 L ${cx + 5.5} 143 L ${cx} 148.5 L ${cx - 5.5} 145 Z" fill="${skinShadow}" opacity="0.68"/>
        <path d="M ${cx - 8} 143 Q ${cx - 5} 147, ${cx - 2.5} 146.5 Q ${cx} 149.5, ${cx + 2.5} 146.5 Q ${cx + 5} 147, ${cx + 8} 143" fill="none" stroke="${ink}" stroke-width="1.8" stroke-linecap="round"/>
        <circle cx="${cx}" cy="141.5" r="2.1" fill="${skinHighlight}" opacity="0.65"/>
      </g>`;
    case 'athletic-wide':
      return `<g data-layer="nose">
        <path d="M ${cx + 2} 119 L ${cx + 8} 142 C ${cx + 9} 147, ${cx + 3} 148.5, ${cx} 148.5 L ${cx - 9} 146 C ${cx - 4} 144, ${cx + 1} 141, ${cx + 2} 119 Z" fill="${skinShadow}" opacity="0.72"/>
        <path d="M ${cx - 11.5} 142 C ${cx - 11} 147, ${cx - 6} 148, ${cx - 2.5} 147.2 Q ${cx} 149.5, ${cx + 2.5} 147.2 C ${cx + 6} 148, ${cx + 11} 147, ${cx + 11.5} 142" fill="none" stroke="${ink}" stroke-width="1.85" stroke-linecap="round"/>
        <ellipse cx="${cx - 6.8}" cy="145" rx="2.4" ry="1.3" fill="${skinDeepShadow}"/>
        <ellipse cx="${cx + 6.8}" cy="145" rx="2.4" ry="1.3" fill="${skinDeepShadow}"/>
        <line x1="${cx - 1}" y1="125" x2="${cx - 1}" y2="139" stroke="${skinHighlight}" stroke-width="2.4" stroke-linecap="round" opacity="0.6"/>
      </g>`;
    case 'short':
      return `<g data-layer="nose">
        <path d="M ${cx + 1.5} 123 L ${cx + 5.5} 140 L ${cx} 144.5 L ${cx - 5.5} 142 Z" fill="${skinShadow}" opacity="0.62"/>
        <path d="M ${cx - 7.5} 140.5 Q ${cx} 146, ${cx + 7.5} 140.5" fill="none" stroke="${ink}" stroke-width="1.75" stroke-linecap="round"/>
        <ellipse cx="${cx - 4.2}" cy="142.2" rx="1.6" ry="1" fill="${skinDeepShadow}"/>
        <ellipse cx="${cx + 4.2}" cy="142.2" rx="1.6" ry="1" fill="${skinDeepShadow}"/>
      </g>`;
    default: // classic
      return `<g data-layer="nose">
        <path d="M ${cx + 1.5} 118 L ${cx + 5.5} 142.5 C ${cx + 5.5} 146, ${cx + 2} 148, ${cx} 148 L ${cx - 6} 145.5 C ${cx - 2} 144, ${cx + 1} 141, ${cx + 1.5} 118 Z" fill="${skinShadow}" opacity="0.68"/>
        <path d="M ${cx - 7.5} 143.5 C ${cx - 6} 147, ${cx - 2.5} 147.8, ${cx} 148 C ${cx + 2.5} 147.8, ${cx + 6} 147, ${cx + 7.5} 143.5" fill="none" stroke="${ink}" stroke-width="1.8" stroke-linecap="round"/>
        <ellipse cx="${cx - 4.5}" cy="145.3" rx="1.7" ry="1" fill="${skinDeepShadow}" opacity="0.8"/>
        <ellipse cx="${cx + 4.5}" cy="145.3" rx="1.7" ry="1" fill="${skinDeepShadow}" opacity="0.8"/>
        <line x1="${cx - 1}" y1="122" x2="${cx - 0.8}" y2="140" stroke="${skinHighlight}" stroke-width="2" stroke-linecap="round" opacity="0.65"/>
      </g>`;
  }
}

function renderMouth(
  style: MouthStyleId,
  lipColor: string,
  skinDeepShadow: string,
  mouthHeight: number,
  ink: string
): string {
  const cx = 128;
  const cy = 164 + mouthHeight;

  const lowerLipShadow = `<path d="M ${cx - 7} ${cy + 6.5} Q ${cx} ${cy + 8.5}, ${cx + 7} ${cy + 6.5}" fill="none" stroke="${skinDeepShadow}" stroke-width="1.6" opacity="0.55" stroke-linecap="round"/>`;

  switch (style) {
    case 'smirk':
      return `<g data-layer="mouth">
        <path d="M ${cx - 13} ${cy + 1} Q ${cx} ${cy + 3.5}, ${cx + 15} ${cy - 3.5}" fill="none" stroke="${ink}" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M ${cx + 15} ${cy - 5} L ${cx + 16.5} ${cy - 2}" stroke="${skinDeepShadow}" stroke-width="1.3" opacity="0.7" stroke-linecap="round"/>
        ${lowerLipShadow}
      </g>`;
    case 'grin':
      return `<g data-layer="mouth">
        <path d="M ${cx - 16} ${cy - 2} Q ${cx} ${cy + 1}, ${cx + 16} ${cy - 2} C ${cx + 14} ${cy + 9}, ${cx - 14} ${cy + 9}, ${cx - 16} ${cy - 2} Z"
          fill="#F8FAFC" stroke="${ink}" stroke-width="2" stroke-linejoin="round"/>
        <path d="M ${cx - 13} ${cy + 3} Q ${cx} ${cy + 4.5}, ${cx + 13} ${cy + 3}" fill="none" stroke="#CBD5E1" stroke-width="1"/>
        <path d="M ${cx - 17} ${cy - 3.5} Q ${cx - 18} ${cy - 1}, ${cx - 16} ${cy + 1}" fill="none" stroke="${skinDeepShadow}" stroke-width="1.2" opacity="0.6"/>
        <path d="M ${cx + 17} ${cy - 3.5} Q ${cx + 18} ${cy - 1}, ${cx + 16} ${cy + 1}" fill="none" stroke="${skinDeepShadow}" stroke-width="1.2" opacity="0.6"/>
        ${lowerLipShadow}
      </g>`;
    case 'serious':
      return `<g data-layer="mouth">
        <path d="M ${cx - 13} ${cy + 1.5} Q ${cx} ${cy - 1.5}, ${cx + 13} ${cy + 1.5}" fill="none" stroke="${ink}" stroke-width="2.3" stroke-linecap="round"/>
        <path d="M ${cx - 8} ${cy + 5.5} Q ${cx} ${cy + 6.5}, ${cx + 8} ${cy + 5.5}" fill="none" stroke="${skinDeepShadow}" stroke-width="1.5" opacity="0.6" stroke-linecap="round"/>
      </g>`;
    case 'slight-smile':
      return `<g data-layer="mouth">
        <path d="M ${cx - 13} ${cy - 1} Q ${cx} ${cy + 5.5}, ${cx + 13} ${cy - 1}" fill="none" stroke="${ink}" stroke-width="2.1" stroke-linecap="round"/>
        <path d="M ${cx - 8} ${cy + 2.5} Q ${cx} ${cy + 5}, ${cx + 8} ${cy + 2.5}" fill="${lipColor}" opacity="0.45"/>
        ${lowerLipShadow}
      </g>`;
    case 'grit':
      return `<g data-layer="mouth">
        <rect x="${cx - 14}" y="${cy - 3.5}" width="28" height="8.5" rx="3.5" fill="#F8FAFC" stroke="${ink}" stroke-width="2"/>
        <line x1="${cx - 13}" y1="${cy + 0.8}" x2="${cx + 13}" y2="${cy + 0.8}" stroke="${ink}" stroke-width="1.1" opacity="0.5"/>
        <line x1="${cx - 6}" y1="${cy - 3}" x2="${cx - 6}" y2="${cy + 4.5}" stroke="#CBD5E1" stroke-width="1"/>
        <line x1="${cx}" y1="${cy - 3}" x2="${cx}" y2="${cy + 4.5}" stroke="#CBD5E1" stroke-width="1"/>
        <line x1="${cx + 6}" y1="${cy - 3}" x2="${cx + 6}" y2="${cy + 4.5}" stroke="#CBD5E1" stroke-width="1"/>
      </g>`;
    case 'neutral':
      return `<g data-layer="mouth">
        <path d="M ${cx - 11} ${cy} Q ${cx} ${cy + 1}, ${cx + 11} ${cy}" fill="none" stroke="${ink}" stroke-width="2.1" stroke-linecap="round"/>
        <path d="M ${cx - 9} ${cy + 0.8} Q ${cx} ${cy + 4.5}, ${cx + 9} ${cy + 0.8}" fill="${lipColor}" opacity="0.45"/>
        ${lowerLipShadow}
      </g>`;
    case 'cheer':
      return `<g data-layer="mouth">
        <path d="M ${cx - 15} ${cy - 3} Q ${cx} ${cy - 5}, ${cx + 15} ${cy - 3} C ${cx + 14} ${cy + 11}, ${cx - 14} ${cy + 11}, ${cx - 15} ${cy - 3} Z"
          fill="#6B1F27" stroke="${ink}" stroke-width="2" stroke-linejoin="round"/>
        <path d="M ${cx - 13} ${cy - 2.5} Q ${cx} ${cy - 4}, ${cx + 13} ${cy - 2.5} L ${cx + 12} ${cy + 1.5} L ${cx - 12} ${cy + 1.5} Z" fill="#F8FAFC"/>
        <ellipse cx="${cx}" cy="${cy + 7.5}" rx="7" ry="2.8" fill="#B94B57"/>
      </g>`;
    case 'confident-tilt':
      return `<g data-layer="mouth">
        <path d="M ${cx - 13} ${cy - 2} Q ${cx} ${cy + 3}, ${cx + 14} ${cy + 0.5}" fill="none" stroke="${ink}" stroke-width="2.15" stroke-linecap="round"/>
        <path d="M ${cx - 15} ${cy - 3.5} L ${cx - 13.5} ${cy - 0.5}" stroke="${skinDeepShadow}" stroke-width="1.2" opacity="0.65" stroke-linecap="round"/>
        ${lowerLipShadow}
      </g>`;
    case 'stoic':
      return `<g data-layer="mouth">
        <path d="M ${cx - 13} ${cy} L ${cx + 13} ${cy}" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M ${cx - 9} ${cy - 2.5} Q ${cx} ${cy - 4.2}, ${cx + 9} ${cy - 2.5}" fill="none" stroke="${lipColor}" stroke-width="1.3" opacity="0.7" stroke-linecap="round"/>
        ${lowerLipShadow}
      </g>`;
    default: // focused
      return `<g data-layer="mouth">
        <path d="M ${cx - 12} ${cy + 0.5} Q ${cx} ${cy + 2.5}, ${cx + 12} ${cy + 0.5}" fill="none" stroke="${ink}" stroke-width="2.15" stroke-linecap="round"/>
        <path d="M ${cx - 8} ${cy - 2} Q ${cx} ${cy - 3.6}, ${cx + 8} ${cy - 2}" fill="none" stroke="${lipColor}" stroke-width="1.2" opacity="0.65"/>
        ${lowerLipShadow}
      </g>`;
  }
}

function renderFacialHair(
  style: FacialHairId,
  hairColorId: FaceRecipe['hairColor'],
  geo: HeadGeometry,
  mouthHeight: number,
  headClipId: string,
  ink: string
): string {
  if (style === 'none') return '';
  const hair = getHairPalette(hairColorId);
  const cx = 128;
  const my = 164 + mouthHeight;
  const cy = geo.chinY;
  const jw = geo.jawHalfWidth;

  switch (style) {
    case 'light-stubble':
      return `<g data-layer="facial-hair" clip-path="url(#${headClipId})">
        <path d="M ${cx - 56} 132 L ${cx - 48} 132 C ${cx - 42} 148, ${cx - 32} 154, ${cx - 20} 154 L ${cx + 20} 154 C ${cx + 32} 154, ${cx + 42} 148, ${cx + 48} 132 L ${cx + 56} 132 L ${cx + 58} 202 L ${cx - 58} 202 Z"
          fill="${hair.stubble}" opacity="0.22"/>
        <!-- Subtle mouth clearing -->
        <ellipse cx="${cx}" cy="${my + 1}" rx="15" ry="6" fill="#FFFFFF" opacity="0.0"/>
      </g>`;
    case 'heavy-stubble':
      return `<g data-layer="facial-hair" clip-path="url(#${headClipId})">
        <path d="M ${cx - 56} 126 L ${cx - 46} 126 C ${cx - 40} 146, ${cx - 28} 153, ${cx - 17} 153 L ${cx + 17} 153 C ${cx + 28} 153, ${cx + 40} 146, ${cx + 46} 126 L ${cx + 56} 126 L ${cx + 58} 204 L ${cx - 58} 204 Z"
          fill="${hair.stubble}" opacity="0.44"/>
        <!-- Subtle chin density -->
        <path d="M ${cx - 18} ${my + 8} Q ${cx} ${my + 11}, ${cx + 18} ${my + 8} L ${cx + 16} ${cy + 2} L ${cx - 16} ${cy + 2} Z"
          fill="${hair.stubble}" opacity="0.24"/>
      </g>`;
    case 'short-boxed':
      return `<g data-layer="facial-hair">
        <path d="M ${cx - jw - 8} 128 L ${cx - jw - 2} 128 C ${cx - jw + 2} 149, ${cx - 28} 156, ${cx - 15} 154 L ${cx + 15} 154 C ${cx + 28} 156, ${cx + jw - 2} 149, ${cx + jw + 2} 128 L ${cx + jw + 8} 128 C ${cx + jw + 9} 162, ${cx + jw - 4} ${cy - 8}, ${cx + 20} ${cy + 1} C ${cx + 8} ${cy + 4}, ${cx - 8} ${cy + 4}, ${cx - 20} ${cy + 1} C ${cx - jw + 4} ${cy - 8}, ${cx - jw - 9} 162, ${cx - jw - 8} 128 Z
          M ${cx - 14} ${my - 3} C ${cx - 14} ${my + 9}, ${cx + 14} ${my + 9}, ${cx + 14} ${my - 3} C ${cx + 10} ${my - 6}, ${cx - 10} ${my - 6}, ${cx - 14} ${my - 3} Z"
          fill="${hair.base}" fill-rule="evenodd" stroke="${ink}" stroke-width="1.6" stroke-linejoin="round"/>
      </g>`;
    case 'full-beard':
      return `<g data-layer="facial-hair">
        <path d="M ${cx - jw - 10} 126 L ${cx - jw - 1} 126 C ${cx - jw + 4} 148, ${cx - 26} 154, ${cx - 16} 153 L ${cx + 16} 153 C ${cx + 26} 154, ${cx + jw - 4} 148, ${cx + jw + 1} 126 L ${cx + jw + 10} 126 C ${cx + jw + 11} 166, ${cx + jw - 2} ${cy + 2}, ${cx + 22} ${cy + 10} C ${cx + 8} ${cy + 14}, ${cx - 8} ${cy + 14}, ${cx - 22} ${cy + 10} C ${cx - jw + 2} ${cy + 2}, ${cx - jw - 11} 166, ${cx - jw - 10} 126 Z
          M ${cx - 14} ${my - 2} C ${cx - 13} ${my + 8}, ${cx + 13} ${my + 8}, ${cx + 14} ${my - 2} C ${cx + 9} ${my - 5}, ${cx - 9} ${my - 5}, ${cx - 14} ${my - 2} Z"
          fill="${hair.base}" fill-rule="evenodd" stroke="${ink}" stroke-width="1.9" stroke-linejoin="round"/>
        <path d="M ${cx + 20} ${cy + 6} C ${cx + jw - 5} ${cy - 4}, ${cx + jw + 4} 166, ${cx + jw + 6} 138" fill="none" stroke="${hair.shadow}" stroke-width="4" opacity="0.45" stroke-linecap="round"/>
      </g>`;
    case 'goatee':
      return `<g data-layer="facial-hair">
        <path d="M ${cx - 16} ${my - 5} C ${cx - 10} ${my - 10}, ${cx + 10} ${my - 10}, ${cx + 16} ${my - 5} C ${cx + 19} ${my + 6}, ${cx + 17} ${cy - 1}, ${cx + 10} ${cy + 2} C ${cx + 4} ${cy + 4}, ${cx - 4} ${cy + 4}, ${cx - 10} ${cy + 2} C ${cx - 17} ${cy - 1}, ${cx - 19} ${my + 6}, ${cx - 16} ${my - 5} Z
          M ${cx - 12} ${my - 2} C ${cx - 11} ${my + 7}, ${cx + 11} ${my + 7}, ${cx + 12} ${my - 2} C ${cx + 8} ${my - 5}, ${cx - 8} ${my - 5}, ${cx - 12} ${my - 2} Z"
          fill="${hair.base}" fill-rule="evenodd" stroke="${ink}" stroke-width="1.4" stroke-linejoin="round"/>
      </g>`;
    case 'van-dyke':
      return `<g data-layer="facial-hair">
        <!-- Mustache -->
        <path d="M ${cx - 17} ${my - 2} C ${cx - 11} ${my - 9}, ${cx - 2} ${my - 8}, ${cx} ${my - 5} C ${cx + 2} ${my - 8}, ${cx + 11} ${my - 9}, ${cx + 17} ${my - 2} C ${cx + 12} ${my - 3.5}, ${cx + 4} ${my - 4}, ${cx} ${my - 2} C ${cx - 4} ${my - 4}, ${cx - 12} ${my - 3.5}, ${cx - 17} ${my - 2} Z"
          fill="${hair.base}" stroke="${ink}" stroke-width="1.2"/>
        <!-- Pointed chin beard -->
        <path d="M ${cx - 11} ${my + 10} L ${cx + 11} ${my + 10} L ${cx + 7} ${cy + 2} Q ${cx} ${cy + 5}, ${cx - 7} ${cy + 2} Z"
          fill="${hair.base}" stroke="${ink}" stroke-width="1.3" stroke-linejoin="round"/>
        <path d="M ${cx - 4} ${my + 5} L ${cx + 4} ${my + 5} L ${cx + 2} ${my + 11} L ${cx - 2} ${my + 11} Z" fill="${hair.base}"/>
      </g>`;
    case 'mustache':
      return `<g data-layer="facial-hair">
        <path d="M ${cx - 18} ${my - 1} C ${cx - 13} ${my - 9}, ${cx - 3} ${my - 9}, ${cx} ${my - 6} C ${cx + 3} ${my - 9}, ${cx + 13} ${my - 9}, ${cx + 18} ${my - 1} C ${cx + 13} ${my - 3}, ${cx + 4} ${my - 4}, ${cx} ${my - 2.5} C ${cx - 4} ${my - 4}, ${cx - 13} ${my - 3}, ${cx - 18} ${my - 1} Z"
          fill="${hair.base}" stroke="${ink}" stroke-width="1.3" stroke-linejoin="round"/>
      </g>`;
    case 'chin-strap':
      return `<g data-layer="facial-hair" clip-path="url(#${headClipId})">
        <path d="M ${cx - 56} 126 L ${cx - 46} 126 C ${cx - 44} 162, ${cx - 28} ${cy - 10}, ${cx} ${cy - 8} C ${cx + 28} ${cy - 10}, ${cx + 44} 162, ${cx + 46} 126 L ${cx + 56} 126 L ${cx + 56} 202 L ${cx - 56} 202 Z"
          fill="${hair.base}" opacity="0.92"/>
      </g>`;
    case 'soul-patch':
      return `<g data-layer="facial-hair">
        <path d="M ${cx - 5} ${my + 7} L ${cx + 5} ${my + 7} L ${cx + 2.5} ${my + 16} Q ${cx} ${my + 18}, ${cx - 2.5} ${my + 16} Z"
          fill="${hair.base}" stroke="${ink}" stroke-width="1.1"/>
      </g>`;
    default:
      return '';
  }
}

function renderFrontHair(
  style: HairStyleId,
  hairColorId: FaceRecipe['hairColor'],
  geo: HeadGeometry,
  headClipId: string,
  ink: string,
  sw: number
): string {
  const hair = getHairPalette(hairColorId);
  const tx = geo.templeX;
  const rx = 256 - tx;

  if (style === 'shaved') {
    return `<g data-layer="hair-front">
      <path d="M 100 58 C 110 52, 124 51, 136 53" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.3"/>
    </g>`;
  }

  switch (style) {
    case 'high-fade':
      return `<g data-layer="hair-front">
        <!-- Skin-fade side shadow clipped to head -->
        <g clip-path="url(#${headClipId})">
          <path d="M 70 72 L 86 72 L 84 114 L 70 114 Z" fill="${hair.stubble}" opacity="0.32"/>
          <path d="M 186 72 L 170 72 L 172 114 L 186 114 Z" fill="${hair.stubble}" opacity="0.32"/>
        </g>
        <!-- Crisp top volume -->
        <path d="M 82 82 C 80 56, 95 36, 128 35 C 161 36, 176 56, 174 82 C 169 74, 158 72, 142 73 C 122 74, 102 72, 82 82 Z"
          fill="${hair.base}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M 96 54 C 110 45, 134 43, 152 50" fill="none" stroke="${hair.highlight}" stroke-width="3.5" stroke-linecap="round" opacity="0.75"/>
        <path d="M 106 64 C 122 58, 144 59, 158 65" fill="none" stroke="${hair.highlight}" stroke-width="2.2" stroke-linecap="round" opacity="0.55"/>
      </g>`;

    case 'buzz-cut':
      return `<g data-layer="hair-front" clip-path="url(#${headClipId})">
        <path d="M 68 42 L 188 42 L 188 106 L 176 106 L 173 84 C 168 74, 154 71, 128 71 C 102 71, 88 74, 83 84 L 80 106 L 68 106 Z"
          fill="${hair.base}" opacity="0.93"/>
        <path d="M 98 56 C 114 49, 138 49, 154 56" fill="none" stroke="${hair.highlight}" stroke-width="3" stroke-linecap="round" opacity="0.35"/>
      </g>`;

    case 'textured-crop':
      return `<g data-layer="hair-front">
        <g clip-path="url(#${headClipId})">
          <path d="M 70 76 L 86 76 L 84 115 L 70 115 Z" fill="${hair.stubble}" opacity="0.35"/>
          <path d="M 186 76 L 170 76 L 172 115 L 186 115 Z" fill="${hair.stubble}" opacity="0.35"/>
        </g>
        <path d="M 78 90 C 75 56, 94 34, 128 33 C 162 34, 181 56, 178 90 L 171 80 L 164 87 L 154 77 L 144 86 L 132 76 L 120 87 L 108 77 L 96 86 L 88 79 Z"
          fill="${hair.base}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M 96 54 L 114 48 M 122 46 L 144 50 M 148 56 L 164 62" stroke="${hair.highlight}" stroke-width="2.8" stroke-linecap="round" opacity="0.75"/>
      </g>`;

    case 'curly-fade':
      return `<g data-layer="hair-front">
        <g clip-path="url(#${headClipId})">
          <path d="M 70 78 L 87 78 L 85 116 L 70 116 Z" fill="${hair.stubble}" opacity="0.35"/>
          <path d="M 186 78 L 169 78 L 171 116 L 186 116 Z" fill="${hair.stubble}" opacity="0.35"/>
        </g>
        <path d="M 80 82 C 74 72, 78 58, 86 52 C 88 40, 102 33, 114 36 C 122 27, 138 27, 146 36 C 158 33, 170 40, 172 52 C 180 58, 182 72, 176 82 C 170 86, 162 82, 156 76 C 148 82, 136 82, 128 76 C 120 82, 108 82, 100 76 C 94 82, 86 86, 80 82 Z"
          fill="${hair.base}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <g fill="none" stroke="${hair.highlight}" stroke-width="2.2" stroke-linecap="round" opacity="0.7">
          <path d="M 96 54 C 100 48, 108 48, 111 54"/>
          <path d="M 118 46 C 123 40, 132 40, 136 46"/>
          <path d="M 143 52 C 148 46, 156 46, 160 52"/>
          <path d="M 106 66 C 111 61, 118 61, 122 66"/>
          <path d="M 134 65 C 139 60, 147 60, 151 65"/>
        </g>
      </g>`;

    case 'crew-cut':
      return `<g data-layer="hair-front">
        <path d="M ${tx - 1} 102 C ${tx - 2} 60, 96 39, 128 39 C 160 39, ${rx + 2} 60, ${rx + 1} 102 L ${rx - 3} 102 L ${rx - 5} 80 C 164 71, 148 68, 128 68 C 108 68, 92 71, ${tx + 5} 80 L ${tx + 3} 102 Z"
          fill="${hair.base}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M 98 54 C 114 48, 138 48, 154 54" fill="none" stroke="${hair.highlight}" stroke-width="3" stroke-linecap="round" opacity="0.6"/>
      </g>`;

    case 'low-taper':
      return `<g data-layer="hair-front">
        <path d="M ${tx - 2} 108 C ${tx - 4} 58, 95 36, 128 36 C 161 36, ${rx + 4} 58, ${rx + 2} 108 L ${rx - 3} 104 L ${rx - 4} 80 C 160 72, 142 74, 128 73 C 114 74, 96 72, ${tx + 4} 80 L ${tx + 3} 104 Z"
          fill="${hair.base}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M 94 56 C 112 46, 142 46, 160 56" fill="none" stroke="${hair.highlight}" stroke-width="3" stroke-linecap="round" opacity="0.65"/>
      </g>`;

    case 'afro':
      return `<g data-layer="hair-front">
        <path d="M 76 88 C 86 73, 108 68, 128 68 C 148 68, 170 73, 180 88 C 186 68, 174 44, 128 42 C 82 44, 70 68, 76 88 Z"
          fill="${hair.base}"/>
        <path d="M 78 86 C 88 73, 108 69, 128 69 C 148 69, 168 73, 178 86" fill="none" stroke="${ink}" stroke-width="${sw}" stroke-linecap="round"/>
        <g fill="none" stroke="${hair.highlight}" stroke-width="2.2" stroke-linecap="round" opacity="0.5">
          <path d="M 88 56 C 95 48, 104 48, 109 54"/>
          <path d="M 118 46 C 125 40, 134 40, 140 46"/>
          <path d="M 148 52 C 155 47, 164 48, 168 56"/>
        </g>
      </g>`;

    case 'cornrows':
      return `<g data-layer="hair-front">
        <path d="M ${tx} 102 C ${tx - 1} 58, 96 40, 128 40 C 160 40, ${rx + 1} 58, ${rx} 102 L ${rx - 4} 96 L ${rx - 5} 78 C 162 69, 146 67, 128 67 C 110 67, 94 69, ${tx + 5} 78 L ${tx + 4} 96 Z"
          fill="${hair.base}" stroke="${ink}" stroke-width="${sw}"/>
        <!-- Scalp part lines for tight cornrows -->
        <g fill="none" stroke="${hair.highlight}" stroke-width="2.2" stroke-linecap="round" opacity="0.55">
          <path d="M 128 42 L 128 67"/>
          <path d="M 112 44 C 111 54, 110 62, 110 69"/>
          <path d="M 144 44 C 145 54, 146 62, 146 69"/>
          <path d="M 97 50 C 95 60, 93 68, 92 75"/>
          <path d="M 159 50 C 161 60, 163 68, 164 75"/>
        </g>
        <g fill="none" stroke="${hair.shadow}" stroke-width="1.4" opacity="0.85">
          <path d="M 120 42 L 119 67"/>
          <path d="M 136 42 L 137 67"/>
          <path d="M 104 46 L 101 71"/>
          <path d="M 152 46 L 155 71"/>
        </g>
      </g>`;

    case 'box-braids':
      return `<g data-layer="hair-front">
        <path d="M 76 92 C 74 56, 96 36, 128 36 C 160 36, 182 56, 180 92 C 170 76, 150 70, 128 70 C 106 70, 86 76, 76 92 Z"
          fill="${hair.base}" stroke="${ink}" stroke-width="${sw}"/>
        <!-- Hanging front braid locks -->
        <g fill="${hair.base}" stroke="${ink}" stroke-width="${sw * 0.8}">
          <rect x="74" y="64" width="11" height="42" rx="5.5" transform="rotate(10 79 85)"/>
          <rect x="86" y="54" width="11" height="36" rx="5.5" transform="rotate(6 91 72)"/>
          <rect x="171" y="64" width="11" height="42" rx="5.5" transform="rotate(-10 176 85)"/>
          <rect x="159" y="54" width="11" height="36" rx="5.5" transform="rotate(-6 164 72)"/>
          <rect x="103" y="48" width="11" height="30" rx="5.5" transform="rotate(4 108 63)"/>
          <rect x="142" y="48" width="11" height="30" rx="5.5" transform="rotate(-4 147 63)"/>
          <rect x="122" y="46" width="12" height="28" rx="6"/>
        </g>
        <g stroke="${hair.highlight}" stroke-width="1.6" stroke-linecap="round" opacity="0.6">
          <line x1="79" y1="74" x2="82" y2="74"/>
          <line x1="78" y1="84" x2="81" y2="84"/>
          <line x1="174" y1="74" x2="177" y2="74"/>
          <line x1="175" y1="84" x2="178" y2="84"/>
          <line x1="126" y1="56" x2="130" y2="56"/>
        </g>
      </g>`;

    case 'short-dreads':
      return `<g data-layer="hair-front">
        <path d="M 74 88 C 72 52, 95 32, 128 32 C 161 32, 184 52, 182 88 C 170 76, 152 72, 128 72 C 104 72, 86 76, 74 88 Z"
          fill="${hair.base}" stroke="${ink}" stroke-width="${sw}"/>
        <g fill="${hair.base}" stroke="${ink}" stroke-width="${sw * 0.85}">
          <rect x="70" y="58" width="14" height="46" rx="7" transform="rotate(14 77 81)"/>
          <rect x="86" y="46" width="14" height="42" rx="7" transform="rotate(8 93 67)"/>
          <rect x="104" y="40" width="14" height="40" rx="7" transform="rotate(3 111 60)"/>
          <rect x="121" y="38" width="14" height="42" rx="7"/>
          <rect x="138" y="40" width="14" height="40" rx="7" transform="rotate(-3 145 60)"/>
          <rect x="156" y="46" width="14" height="42" rx="7" transform="rotate(-8 163 67)"/>
          <rect x="172" y="58" width="14" height="46" rx="7" transform="rotate(-14 179 81)"/>
        </g>
        <g stroke="${hair.highlight}" stroke-width="2" stroke-linecap="round" opacity="0.65">
          <line x1="110" y1="48" x2="110" y2="66"/>
          <line x1="128" y1="46" x2="128" y2="68"/>
          <line x1="145" y1="48" x2="145" y2="66"/>
        </g>
      </g>`;

    case 'slick-back':
      return `<g data-layer="hair-front">
        <path d="M ${tx - 2} 106 C ${tx - 6} 62, 90 34, 128 33 C 166 34, ${rx + 6} 62, ${rx + 2} 106 L ${rx - 3} 102 C ${rx - 2} 84, 168 72, 152 69 C 138 66, 118 66, 104 69 C 88 72, ${tx + 2} 84, ${tx + 3} 102 Z"
          fill="${hair.base}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M 102 64 C 106 50, 116 42, 128 41 C 140 42, 150 50, 154 64" fill="none" stroke="${hair.highlight}" stroke-width="2.6" stroke-linecap="round" opacity="0.7"/>
        <path d="M 116 62 C 118 52, 122 46, 128 45 C 134 46, 138 52, 140 62" fill="none" stroke="${hair.highlight}" stroke-width="2" stroke-linecap="round" opacity="0.5"/>
      </g>`;

    case 'side-part':
      return `<g data-layer="hair-front">
        <path d="M ${tx - 2} 108 C ${tx - 5} 62, 92 34, 128 34 C 164 34, ${rx + 5} 60, ${rx + 2} 108 L ${rx - 3} 102 C ${rx - 3} 86, 166 74, 148 72 C 128 70, 110 78, 96 72 L 91 84 C 86 86, ${tx + 3} 94, ${tx + 3} 102 Z"
          fill="${hair.base}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <!-- Part line accent -->
        <path d="M 96 72 C 98 58, 104 48, 112 44" fill="none" stroke="${hair.shadow}" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M 114 48 C 130 44, 150 48, 164 60" fill="none" stroke="${hair.highlight}" stroke-width="3" stroke-linecap="round" opacity="0.72"/>
      </g>`;

    case 'messy-waves':
      return `<g data-layer="hair-front">
        <path d="M 73 108 C 68 62, 88 32, 128 30 C 168 32, 188 62, 183 108 L 175 94 C 170 76, 158 76, 148 84 C 142 74, 130 74, 122 86 C 114 76, 100 76, 92 86 C 85 80, 80 86, 78 96 Z"
          fill="${hair.base}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M 94 56 C 106 44, 124 44, 134 52 C 144 44, 160 46, 168 58" fill="none" stroke="${hair.highlight}" stroke-width="2.8" stroke-linecap="round" opacity="0.72"/>
        <path d="M 102 68 C 114 60, 132 62, 146 68" fill="none" stroke="${hair.highlight}" stroke-width="2" stroke-linecap="round" opacity="0.5"/>
      </g>`;

    case 'middle-part':
      return `<g data-layer="hair-front">
        <!-- Left curtain -->
        <path d="M 128 36 C 90 36, 70 64, 72 114 L 82 110 C 83 88, 96 74, 120 74 C 125 66, 127 56, 128 46 Z"
          fill="${hair.base}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <!-- Right curtain -->
        <path d="M 128 36 C 166 36, 186 64, 184 114 L 174 110 C 173 88, 160 74, 136 74 C 131 66, 129 56, 128 46 Z"
          fill="${hair.base}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M 92 64 C 100 50, 112 45, 122 45" fill="none" stroke="${hair.highlight}" stroke-width="2.6" stroke-linecap="round" opacity="0.68"/>
        <path d="M 164 64 C 156 50, 144 45, 134 45" fill="none" stroke="${hair.highlight}" stroke-width="2.6" stroke-linecap="round" opacity="0.68"/>
      </g>`;

    case 'spiky-quiff':
      return `<g data-layer="hair-front">
        <g clip-path="url(#${headClipId})">
          <path d="M 70 80 L 86 80 L 84 116 L 70 116 Z" fill="${hair.stubble}" opacity="0.34"/>
          <path d="M 186 80 L 170 80 L 172 116 L 186 116 Z" fill="${hair.stubble}" opacity="0.34"/>
        </g>
        <path d="M 80 86 L 78 58 L 90 62 L 96 34 L 114 48 L 128 24 L 142 46 L 158 34 L 164 60 L 176 56 L 176 86 C 162 74, 144 72, 128 72 C 112 72, 94 74, 80 86 Z"
          fill="${hair.base}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M 104 54 L 126 36 L 138 56" fill="none" stroke="${hair.highlight}" stroke-width="2.8" stroke-linecap="round" opacity="0.72"/>
      </g>`;

    default:
      return '';
  }
}

function renderAccessory(
  accessory: AccessoryId,
  color: string,
  geo: HeadGeometry,
  eyeSpacing: number,
  ink: string,
  sw: number
): string {
  if (accessory === 'none') return '';
  const lx = 104 - eyeSpacing;
  const rx = 152 + eyeSpacing;
  const tx = geo.templeX;
  const rtx = 256 - tx;

  const eyeBlackMarkup = `
    <g data-part="eye-black">
      <path d="M ${lx - 11} 129 L ${lx + 10} 127.5 L ${lx + 9} 133.5 L ${lx - 10} 134.5 Z" fill="#18181B" opacity="0.9"/>
      <path d="M ${rx + 11} 129 L ${rx - 10} 127.5 L ${rx - 9} 133.5 L ${rx + 10} 134.5 Z" fill="#18181B" opacity="0.9"/>
    </g>
  `;

  const headbandMarkup = `
    <g data-part="headband">
      <path d="M ${tx - 3} 74 C 98 67, 158 67, ${rtx + 3} 74 L ${rtx + 3} 86 C 158 79, 98 79, ${tx - 3} 86 Z"
        fill="${color}" stroke="${ink}" stroke-width="${sw}"/>
      <path d="M ${tx} 80 C 102 74, 154 74, ${rtx} 80" fill="none" stroke="${ink}" stroke-width="1" opacity="0.22"/>
      <rect x="122" y="72.5" width="12" height="5" rx="1.5" fill="${color === '#18181B' ? '#F8FAFC' : '#18181B'}" opacity="0.85"/>
    </g>
  `;

  switch (accessory) {
    case 'headband':
      return `<g data-layer="accessory">${headbandMarkup}</g>`;
    case 'sweatband':
      return `<g data-layer="accessory">
        <path d="M ${tx - 4} 68 C 98 61, 158 61, ${rtx + 4} 68 L ${rtx + 3} 87 C 158 80, 98 80, ${tx - 3} 87 Z"
          fill="${color}" stroke="${ink}" stroke-width="${sw}"/>
        <path d="M ${tx - 2} 74 C 98 67.5, 158 67.5, ${rtx + 2} 74" fill="none" stroke="${color === '#F8FAFC' ? '#0F766E' : '#F8FAFC'}" stroke-width="2.6" opacity="0.85"/>
        <path d="M ${tx - 2} 81 C 98 74.5, 158 74.5, ${rtx + 2} 81" fill="none" stroke="${color === '#F8FAFC' ? '#0F766E' : '#F8FAFC'}" stroke-width="2.6" opacity="0.85"/>
      </g>`;
    case 'eye-black':
      return `<g data-layer="accessory">${eyeBlackMarkup}</g>`;
    case 'headband-eyeblack':
      return `<g data-layer="accessory">${headbandMarkup}${eyeBlackMarkup}</g>`;
    case 'nose-strip':
      return `<g data-layer="accessory">
        <path d="M 116 134 C 122 131.5, 134 131.5, 140 134 L 139 140.5 C 133 138.5, 123 138.5, 117 140.5 Z"
          fill="${color}" stroke="${ink}" stroke-width="1.4" stroke-linejoin="round"/>
        <line x1="120" y1="136.5" x2="136" y2="136.5" stroke="${ink}" stroke-width="0.9" opacity="0.28"/>
      </g>`;
    case 'cheek-bandage':
      return `<g data-layer="accessory" transform="rotate(-12 ${rx + 2} 139)">
        <rect x="${rx - 10}" y="134" width="23" height="9.5" rx="3" fill="${color}" stroke="${ink}" stroke-width="1.3"/>
        <rect x="${rx - 4}" y="135.5" width="11" height="6.5" rx="1" fill="${ink}" opacity="0.09"/>
        <circle cx="${rx - 7}" cy="138.7" r="0.8" fill="${ink}" opacity="0.35"/>
        <circle cx="${rx + 10}" cy="138.7" r="0.8" fill="${ink}" opacity="0.35"/>
      </g>`;
    case 'sport-shades':
      return `<g data-layer="accessory">
        <path d="M ${tx + 1} 113 L ${lx - 18} 113 M ${rtx - 1} 113 L ${rx + 18} 113" stroke="${color}" stroke-width="3.6" stroke-linecap="round"/>
        <path d="M ${lx - 18} 110 C ${lx - 6} 106, ${rx + 6} 106, ${rx + 18} 110 L ${rx + 14} 127 C ${rx + 4} 130, 136 128, 128 122 C 120 128, ${lx - 4} 130, ${lx - 14} 127 Z"
          fill="#0F172A" stroke="${color}" stroke-width="2.8" stroke-linejoin="round"/>
        <path d="M ${lx - 10} 112 L ${lx + 6} 112 L ${lx - 4} 125 L ${lx - 12} 125 Z" fill="#38BDF8" opacity="0.32"/>
        <path d="M ${rx - 4} 112 L ${rx + 10} 112 L ${rx + 2} 125 L ${rx - 8} 125 Z" fill="#38BDF8" opacity="0.32"/>
      </g>`;
    case 'round-glasses':
      return `<g data-layer="accessory">
        <line x1="${tx + 1}" y1="116" x2="${lx - 15}" y2="116" stroke="${color}" stroke-width="2.4"/>
        <line x1="${rtx - 1}" y1="116" x2="${rx + 15}" y2="116" stroke="${color}" stroke-width="2.4"/>
        <path d="M ${lx + 15} 116 Q 128 113, ${rx - 15} 116" fill="none" stroke="${color}" stroke-width="2.4"/>
        <circle cx="${lx}" cy="118" r="15" fill="#FFFFFF" fill-opacity="0.14" stroke="${color}" stroke-width="2.6"/>
        <circle cx="${rx}" cy="118" r="15" fill="#FFFFFF" fill-opacity="0.14" stroke="${color}" stroke-width="2.6"/>
        <path d="M ${lx - 8} 111 L ${lx - 2} 117" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity="0.5"/>
        <path d="M ${rx - 8} 111 L ${rx - 2} 117" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity="0.5"/>
      </g>`;
    case 'rect-glasses':
      return `<g data-layer="accessory">
        <line x1="${tx + 1}" y1="115" x2="${lx - 17}" y2="115" stroke="${color}" stroke-width="2.6"/>
        <line x1="${rtx - 1}" y1="115" x2="${rx + 17}" y2="115" stroke="${color}" stroke-width="2.6"/>
        <line x1="${lx + 16}" y1="116" x2="${rx - 16}" y2="116" stroke="${color}" stroke-width="2.6"/>
        <rect x="${lx - 17}" y="108" width="33" height="19" rx="4" fill="#FFFFFF" fill-opacity="0.12" stroke="${color}" stroke-width="2.8"/>
        <rect x="${rx - 16}" y="108" width="33" height="19" rx="4" fill="#FFFFFF" fill-opacity="0.12" stroke="${color}" stroke-width="2.8"/>
        <path d="M ${lx - 11} 112 L ${lx - 5} 122" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity="0.45"/>
        <path d="M ${rx - 10} 112 L ${rx - 4} 122" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity="0.45"/>
      </g>`;
    case 'ear-stud':
      return `<g data-layer="accessory">
        <circle cx="${geo.earX - 3}" cy="${geo.earY + 13}" r="3.2" fill="${color}" stroke="${ink}" stroke-width="1.2"/>
        <circle cx="${geo.earX - 4}" cy="${geo.earY + 12}" r="1" fill="#FFFFFF"/>
      </g>`;
    case 'ear-hoop':
      return `<g data-layer="accessory">
        <circle cx="${geo.earX - 3}" cy="${geo.earY + 17}" r="5.5" fill="none" stroke="${color}" stroke-width="2.2"/>
        <circle cx="${geo.earX - 3}" cy="${geo.earY + 17}" r="5.5" fill="none" stroke="${ink}" stroke-width="0.7" opacity="0.5"/>
      </g>`;
    case 'brow-scar':
      return `<g data-layer="accessory">
        <path d="M ${rx + 5} 96 L ${rx + 1} 111" stroke="#A65E58" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M ${rx + 5.8} 96.5 L ${rx + 1.8} 111.2" stroke="#F8D7D2" stroke-width="0.9" stroke-linecap="round" opacity="0.75"/>
      </g>`;
    default:
      return '';
  }
}

export function renderFaceSvg(recipe: FaceRecipe, options: RenderOptions = {}): string {
  const size = options.size;
  const includeXmlns = options.includeXmlns ?? true;
  const prefix = options.idPrefix ?? 'pf';
  const ink = '#181922';
  const sw = getOutlineWidth(recipe.outlineWeight);

  const skin = getSkinPalette(recipe.skinTone);
  const hair = getHairPalette(recipe.hairColor);
  const geo = HEAD_GEOMETRY[recipe.faceShape] ?? HEAD_GEOMETRY.oval;
  const headClipId = `${prefix}-head-clip`;

  const backdrop = renderBackdrop(
    recipe.backdrop,
    recipe.kitPrimary,
    recipe.kitSecondary,
    prefix
  );

  const backHair = renderBackHair(recipe.hairStyle, hair.base, hair.shadow, ink, sw);
  const kitAndNeck = renderKitAndNeck(recipe, geo, ink, sw);
  const ears = renderEars(geo, skin.base, skin.shadow, skin.earInner, ink, sw);
  const facialHair = renderFacialHair(
    recipe.facialHair,
    recipe.hairColor,
    geo,
    recipe.mouthHeight,
    headClipId,
    ink
  );
  const eyes = renderEyes(
    recipe.eyeStyle,
    recipe.eyeColor,
    skin.shadow,
    recipe.eyeSpacing,
    ink,
    sw
  );
  const brows = renderBrows(
    recipe.browStyle,
    recipe.hairColor,
    recipe.eyeSpacing,
    recipe.browHeight,
    ink
  );
  const nose = renderNose(
    recipe.noseStyle,
    skin.shadow,
    skin.deepShadow,
    skin.highlight,
    ink
  );
  const mouth = renderMouth(
    recipe.mouthStyle,
    skin.lip,
    skin.deepShadow,
    recipe.mouthHeight,
    ink
  );
  const frontHair = renderFrontHair(
    recipe.hairStyle,
    recipe.hairColor,
    geo,
    headClipId,
    ink,
    sw
  );
  const accessory = renderAccessory(
    recipe.accessory,
    recipe.accessoryColor,
    geo,
    recipe.eyeSpacing,
    ink,
    sw
  );

  const guides = options.showGuides
    ? `<g data-layer="guides" stroke="#0F766E" stroke-opacity="0.35" stroke-width="0.9" stroke-dasharray="3 3">
        <line x1="128" y1="12" x2="128" y2="244"/>
        <line x1="20" y1="118" x2="236" y2="118"/>
        <line x1="20" y1="148" x2="236" y2="148"/>
        <line x1="20" y1="164" x2="236" y2="164"/>
      </g>`
    : '';

  const sizeAttrs = size ? ` width="${size}" height="${size}"` : '';
  const xmlnsAttr = includeXmlns ? ' xmlns="http://www.w3.org/2000/svg"' : '';

  return `<svg${xmlnsAttr} viewBox="0 0 256 256"${sizeAttrs} role="img" aria-label="2D Athlete Portrait">
  <defs>
    ${backdrop.defs}
    <clipPath id="${headClipId}">
      <path d="${geo.path}"/>
    </clipPath>
  </defs>
  ${backdrop.layer}
  ${backHair}
  ${kitAndNeck}
  ${ears}
  <g data-layer="face-base">
    <path d="${geo.path}" fill="${skin.base}"/>
    ${
      recipe.celShading
        ? `<path d="${geo.shadePath}" fill="${skin.shadow}" opacity="0.62"/>
           <path d="${geo.highlightPath}" fill="${skin.highlight}" opacity="0.48"/>
           <ellipse cx="96" cy="138" rx="11" ry="6" fill="${skin.blush}" opacity="0.16"/>
           <ellipse cx="160" cy="138" rx="11" ry="6" fill="${skin.blush}" opacity="0.12"/>`
        : ''
    }
    <path d="${geo.path}" fill="none" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
  </g>
  ${facialHair}
  ${eyes}
  ${brows}
  ${nose}
  ${mouth}
  ${frontHair}
  ${accessory}
  ${guides}
</svg>`;
}

/**
 * Renders a zoomed-in SVG thumbnail focused on the active modular part
 * so users see clear visual previews of eyes, noses, mouths, hair, etc.
 */
export function renderCategoryPreviewSvg(
  recipe: FaceRecipe,
  focus: 'full' | 'eyes' | 'nose' | 'mouth' | 'hair' | 'facial-hair' | 'kit',
  idPrefix: string
): string {
  const viewBoxes: Record<typeof focus, string> = {
    full: '22 14 212 212',
    eyes: '64 88 128 56',
    nose: '92 110 72 52',
    mouth: '86 144 84 44',
    hair: '38 14 180 144',
    'facial-hair': '64 122 128 90',
    kit: '24 166 208 90',
  };

  const fullSvg = renderFaceSvg(
    {
      ...recipe,
      backdrop: focus === 'kit' ? recipe.backdrop : 'studio-light',
    },
    { idPrefix, includeXmlns: true }
  );

  return fullSvg.replace('viewBox="0 0 256 256"', `viewBox="${viewBoxes[focus]}"`);
}
