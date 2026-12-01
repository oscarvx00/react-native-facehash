// ============================================================================
// Primary Export
// ============================================================================

export type { FacehashProps, Variant, Intensity3D, Shape } from "./facehash";
export { Facehash } from "./facehash";

export {
  FacehashProvider,
  useFacehashContext,
  type FacehashContextValue,
} from "./facehash-context";

// ============================================================================
// Avatar Compound Components - For image + fallback pattern
// ============================================================================

export {
  Avatar,
  type AvatarContextValue,
  type AvatarProps,
  type ImageLoadingStatus,
  useAvatarContext,
} from "./avatar";
export { AvatarFallback, type AvatarFallbackProps } from "./avatar-fallback";
export { AvatarImage, type AvatarImageProps } from "./avatar-image";

// ============================================================================
// Face Components - For custom compositions
// ============================================================================

export {
  CrossFace,
  CurvedFace,
  FACES,
  type FaceComponent,
  type FaceProps,
  LineFace,
  RoundFace,
} from "./faces";

// ============================================================================
// Utilities
// ============================================================================

export {
  computeFacehash,
  type FacehashBlinkTiming,
  type FacehashBlinkTimings,
  type FacehashData,
  type FaceType,
} from "./core";
export {
  type ColorPalette,
  DEFAULT_COLORS,
  DEFAULT_COLORS_DARK,
  DEFAULT_COLORS_LIGHT,
  stringHash,
} from "./utils";
