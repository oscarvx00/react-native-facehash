export type { FacehashProps, Variant, Intensity3D, Shape } from "./facehash";
export { Facehash } from "./facehash";

export {
  FacehashProvider,
  useFacehashContext,
  type FacehashContextValue,
} from "./facehash-context";

export {
  Avatar,
  type AvatarContextValue,
  type AvatarProps,
  useAvatarContext,
} from "./avatar";
export { AvatarFallback, type AvatarFallbackProps } from "./avatar-fallback";
export { AvatarImage, type AvatarImageProps } from "./avatar-image";

export {
  type ColorPalette,
  DEFAULT_COLORS,
  DEFAULT_COLORS_DARK,
  DEFAULT_COLORS_LIGHT,
  stringHash,
} from "./utils";
