import {
  Image,
  StyleSheet,
  type ImageProps,
  type ImageSourcePropType,
  type ImageStyle,
  type StyleProp,
} from "react-native";
import { useAvatarContext, type ImageLoadingStatus } from "./avatar";
import { useCallback, useLayoutEffect, useMemo } from "react";

export type AvatarImageProps = Omit<ImageProps, "source"> & {
  /**
   * The image to show: a URL string or any React Native image source
   * (`{ uri, headers }`, `require("./photo.png")`, ...).
   * If empty or undefined, triggers the error state so the fallback shows.
   */
  source?: string | ImageSourcePropType | null;

  /**
   * Callback when the image loading status changes.
   */
  onLoadingStatusChange?: (status: ImageLoadingStatus) => void;

  style?: StyleProp<ImageStyle>;
};

function normalizeSource(
  source: AvatarImageProps["source"]
): ImageSourcePropType | null {
  if (source == null || source === "") {
    return null;
  }
  if (typeof source === "string") {
    return { uri: source };
  }
  if (typeof source === "object" && !Array.isArray(source)) {
    // `{ uri: "" }` cannot load either.
    if ("uri" in source && !source.uri) {
      return null;
    }
  }
  return source;
}

/**
 * Stable identity for a source, so an inline `{ uri }` object recreated on
 * every render does not restart loading.
 */
function getSourceKey(source: ImageSourcePropType): string {
  return typeof source === "number"
    ? `asset:${source}`
    : JSON.stringify(source);
}

/**
 * Image component that syncs its loading state with the Avatar context.
 * Stays hidden while loading and when loading fails, so the fallback shows.
 *
 * @example
 * ```tsx
 * <Avatar>
 *   <AvatarImage source="https://example.com/photo.jpg" />
 *   <AvatarFallback name="John Doe" />
 * </Avatar>
 * ```
 */
export function AvatarImage({
  source,
  style,
  onLoadingStatusChange,
  onLoad,
  onError,
  resizeMode = "cover",
  ...props
}: AvatarImageProps) {
  const { imageLoadingStatus, onImageLoadingStatusChange } = useAvatarContext();

  const normalizedSource = normalizeSource(source);
  const sourceKey =
    normalizedSource == null ? null : getSourceKey(normalizedSource);
  // Keep the same source object while its key is unchanged.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const imageSource = useMemo(() => normalizedSource, [sourceKey]);

  const updateStatus = useCallback(
    (status: ImageLoadingStatus) => {
      onImageLoadingStatusChange(status);
      onLoadingStatusChange?.(status);
    },
    [onImageLoadingStatusChange, onLoadingStatusChange]
  );

  useLayoutEffect(() => {
    updateStatus(sourceKey == null ? "error" : "loading");
  }, [sourceKey, updateStatus]);

  if (imageSource == null || imageLoadingStatus === "error") {
    return null;
  }

  const isLoaded = imageLoadingStatus === "loaded";

  return (
    <Image
      key={sourceKey ?? undefined}
      resizeMode={resizeMode}
      {...props}
      source={imageSource}
      onLoad={(event) => {
        updateStatus("loaded");
        onLoad?.(event);
      }}
      onError={(event) => {
        updateStatus("error");
        onError?.(event);
      }}
      style={[styles.image, style, !isLoaded && styles.hidden]}
    />
  );
}

const styles = StyleSheet.create({
  image: {
    aspectRatio: 1,
    width: "100%",
    height: "100%",
  },
  // Kept mounted (so it loads) but invisible and out of the layout flow.
  hidden: {
    position: "absolute",
    opacity: 0,
  },
});
