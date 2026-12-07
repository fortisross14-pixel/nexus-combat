export type FaceShapeId =
  | 'oval'
  | 'square'
  | 'diamond'
  | 'round'
  | 'oblong'
  | 'triangle'
  | 'heart'
  | 'angular';

export type SkinToneId =
  | 'porcelain'
  | 'ivory-warm'
  | 'fair-warm'
  | 'warm-peach'
  | 'light-neutral'
  | 'light-golden'
  | 'sand'
  | 'warm-wheat'
  | 'olive'
  | 'golden-tan'
  | 'southeast-tan'
  | 'bronze'
  | 'caramel'
  | 'chestnut'
  | 'umber'
  | 'mahogany'
  | 'espresso';

export type EyeStyleId =
  | 'athletic'
  | 'focused'
  | 'sharp'
  | 'wide'
  | 'relaxed'
  | 'hooded'
  | 'confident'
  | 'intense'
  | 'almond'
  | 'narrow'
  | 'monolid-classic'
  | 'monolid-sharp'
  | 'monolid-relaxed'
  | 'tapered-almond'
  | 'phoenix-focused';

export type BrowStyleId =
  | 'straight'
  | 'thick'
  | 'arched'
  | 'angled'
  | 'flat'
  | 'scarred'
  | 'bushy'
  | 'thin';

export type EyeColorId =
  | 'dark-brown'
  | 'espresso'
  | 'hazel'
  | 'amber'
  | 'green'
  | 'blue'
  | 'steel-gray'
  | 'ice-blue';

export type NoseStyleId =
  | 'classic'
  | 'broad'
  | 'narrow'
  | 'button'
  | 'aquiline'
  | 'defined'
  | 'athletic-wide'
  | 'short';

export type MouthStyleId =
  | 'focused'
  | 'smirk'
  | 'grin'
  | 'serious'
  | 'slight-smile'
  | 'grit'
  | 'neutral'
  | 'cheer'
  | 'confident-tilt'
  | 'stoic';

export type HairStyleId =
  | 'high-fade'
  | 'buzz-cut'
  | 'textured-crop'
  | 'curly-fade'
  | 'crew-cut'
  | 'low-taper'
  | 'afro'
  | 'cornrows'
  | 'box-braids'
  | 'short-dreads'
  | 'slick-back'
  | 'side-part'
  | 'messy-waves'
  | 'middle-part'
  | 'spiky-quiff'
  | 'shaved';

export type HairColorId =
  | 'jet-black'
  | 'soft-black'
  | 'espresso'
  | 'chestnut'
  | 'auburn'
  | 'copper'
  | 'dirty-blonde'
  | 'golden-blonde'
  | 'platinum'
  | 'ash-brown'
  | 'bleached-tips'
  | 'silver-tint';

export type FacialHairId =
  | 'none'
  | 'light-stubble'
  | 'heavy-stubble'
  | 'short-boxed'
  | 'full-beard'
  | 'goatee'
  | 'van-dyke'
  | 'mustache'
  | 'chin-strap'
  | 'soul-patch';

export type AccessoryId =
  | 'none'
  | 'headband'
  | 'sweatband'
  | 'eye-black'
  | 'nose-strip'
  | 'cheek-bandage'
  | 'sport-shades'
  | 'round-glasses'
  | 'rect-glasses'
  | 'ear-stud'
  | 'ear-hoop'
  | 'brow-scar'
  | 'headband-eyeblack';

export type KitStyleId =
  | 'fighter-bare'
  | 'fighter-rashguard'
  | 'fighter-gi'
  | 'fighter-walkout'
  | 'crew-jersey'
  | 'vneck-jersey'
  | 'striped-kit'
  | 'collar-polo'
  | 'basketball-tank'
  | 'training-zip';

export type BackdropStyleId =
  | 'transparent'
  | 'studio-light'
  | 'pitch-dark'
  | 'team-radial'
  | 'card-stripes';

export interface FaceRecipe {
  faceShape: FaceShapeId;
  skinTone: SkinToneId;
  eyeStyle: EyeStyleId;
  eyeColor: EyeColorId;
  browStyle: BrowStyleId;
  noseStyle: NoseStyleId;
  mouthStyle: MouthStyleId;
  hairStyle: HairStyleId;
  hairColor: HairColorId;
  facialHair: FacialHairId;
  accessory: AccessoryId;
  accessoryColor: string;
  kitStyle: KitStyleId;
  kitPrimary: string;
  kitSecondary: string;
  backdrop: BackdropStyleId;
  /** Optional subtle proportion adjustments (-3 to +3) */
  eyeSpacing: number;
  browHeight: number;
  mouthHeight: number;
  celShading: boolean;
  outlineWeight: 'thin' | 'standard' | 'bold';
}

export interface SkinPalette {
  id: SkinToneId;
  label: string;
  base: string;
  shadow: string;
  deepShadow: string;
  highlight: string;
  blush: string;
  lip: string;
  earInner: string;
}

export interface HairPalette {
  id: HairColorId;
  label: string;
  base: string;
  highlight: string;
  shadow: string;
  stubble: string;
}

export interface EyePalette {
  id: EyeColorId;
  label: string;
  iris: string;
  ring: string;
}

export interface CatalogOption<T extends string = string> {
  id: T;
  label: string;
  tag?: string;
}

export interface KitColorPreset {
  id: string;
  label: string;
  primary: string;
  secondary: string;
}

export interface AthleteProfile {
  id: string;
  name: string;
  position: string;
  number: number;
  sport: string;
  seed?: string;
  createdAt: string;
  recipe: FaceRecipe;
}

export interface BatchGenerationSpec {
  count: number;
  seed: string;
  sport: string;
  kitStyle: KitStyleId;
  kitPrimary: string;
  kitSecondary: string;
  backdrop: BackdropStyleId;
  facialHairChance: number; // 0 to 1
  accessoryChance: number; // 0 to 1
  uniformKit: boolean;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  recipe?: FaceRecipe;
}

export interface RenderOptions {
  size?: number;
  includeXmlns?: boolean;
  idPrefix?: string;
  showGuides?: boolean;
}
