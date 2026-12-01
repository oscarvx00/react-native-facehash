import { createContext, useContext, useMemo, useState } from "react";
import {
  View,
  type StyleProp,
  type ViewStyle,
  type ViewProps,
  StyleSheet,
} from "react-native";
import type { Shape } from "./core";
import { useFacehashContext } from "./facehash-context";

export type ImageLoadingStatus = "idle" | "loading" | "loaded" | "error";

export type AvatarContextValue = {
  imageLoadingStatus: ImageLoadingStatus;
  onImageLoadingStatusChange: (status: ImageLoadingStatus) => void;
};

const AvatarContext = createContext<AvatarContextValue | null>(null);

/**
 * Hook to access the Avatar context.
 * Throws an error if used outside of Avatar.
 */
export const useAvatarContext = () => {
  const context = useContext(AvatarContext);
  if (!context) {
    throw new Error(
      "Avatar compound components must be rendered within an Avatar component"
    );
  }
  return context;
};

export type AvatarProps = ViewProps & {
  /**
   * Container shape. Falls back to the `FacehashProvider` value.
   * @default "circle"
   */
  shape?: Shape;

  /**
   * Size in pixels or percentage. Falls back to the `FacehashProvider` value.
   * @default 32
   */
  size?: number | string;

  style?: StyleProp<ViewStyle>;
};

const DEFAULTS = {
  size: 32,
  shape: "circle" as Shape,
};

/**
 * Root avatar component that provides context for image loading state.
 * `size` and `shape` default to the closest `FacehashProvider` values.
 *
 * @example
 * ```tsx
 * <Avatar style={{ width: 40, height: 40, borderRadius: 20, overflow: "hidden" }}>
 *   <AvatarImage source="/photo.jpg" />
 *   <AvatarFallback name="John Doe" />
 * </Avatar>
 * ```
 */
export function Avatar({
  children,
  style,
  size: sizeProp,
  shape: shapeProp,
  ...props
}: AvatarProps) {
  const ctx = useFacehashContext();
  const size = sizeProp ?? ctx.size ?? DEFAULTS.size;
  const shape = shapeProp ?? ctx.shape ?? DEFAULTS.shape;

  const [imageLoadingStatus, setImageLoadingStatus] =
    useState<ImageLoadingStatus>("idle");

  const contextValue: AvatarContextValue = useMemo(
    () => ({
      imageLoadingStatus,
      onImageLoadingStatusChange: setImageLoadingStatus,
    }),
    [imageLoadingStatus]
  );

  return (
    <AvatarContext.Provider value={contextValue}>
      <View
        style={[
          styles.avatar,
          {
            width: size,
            height: size,
            borderRadius:
              shape === "circle"
                ? typeof size === "number"
                  ? size / 2
                  : "50%"
                : 4,
          },
          style,
        ]}
        {...props}
      >
        {children}
      </View>
    </AvatarContext.Provider>
  );
}

const styles = StyleSheet.create({
  avatar: {
    flexShrink: 0,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
});
