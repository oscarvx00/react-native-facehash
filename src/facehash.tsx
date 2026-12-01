import {
  StyleSheet,
  View,
  type StyleProp,
  type ViewProps,
  type ViewStyle,
} from "react-native";
import {
  createFacehashScene,
  type Intensity3D,
  type Variant,
  type Shape,
} from "./core";
import { forwardRef, useId, useMemo, type ComponentRef } from "react";
import { FacehashSceneSvg } from "./facehash-scene-svg";
import { useFacehashContext } from "./facehash-context";

export type { Intensity3D, Variant, Shape } from "./core";

export interface FacehashProps extends Omit<ViewProps, "children" | "style"> {
  /**
   * String to generate a deterministic face from.
   * Same string always produces the same face.
   */
  name: string;

  /**
   * Size in pixels or as a percentage of the parent (e.g. `"100%"`).
   * @default 40
   */
  size?: number | string;

  /**
   * Background style.
   * - "gradient": Adds gradient overlay (default)
   * - "solid": Plain background color
   * @default "gradient"
   */
  variant?: Variant;

  /**
   * 3D effect intensity.
   * @default "dramatic"
   */
  intensity3d?: Intensity3D;

  /**
   * Shape of the face container.
   * @default "circle"
   */
  shape?: Shape;

  /**
   * Show first letter of name below the face.
   * @default true
   */
  showInitial?: boolean;

  /**
   * Hex color array for the background. The color is picked
   * deterministically from the name.
   */
  colors?: string[];

  /**
   * @deprecated Tailwind classes are a web-only concept and this prop has no
   * effect in React Native. It will be removed in the next major version.
   */
  gradientOverlayClass?: string;

  /**
   * Custom mouth renderer. When provided, replaces the initial letter.
   * Useful for showing loading spinners, custom icons, etc.
   */
  onRenderMouth?: () => React.ReactNode;

  /**
   * Enable eye blinking animation, with deterministic timing per name.
   * @default false
   */
  enableBlink?: boolean;

  /**
   * Color for the face elements (eyes, initial letter).
   * @default "#000"
   */
  faceColor?: string;

  /**
   * Additional styles for the face container.
   */
  style?: StyleProp<ViewStyle>;
}

const DEFAULTS = {
  size: 40,
  variant: "gradient" as Variant,
  intensity3d: "dramatic" as Intensity3D,
  shape: "circle" as Shape,
  showInitial: true,
  enableBlink: false,
  faceColor: "#000",
};

function sanitizeId(value: string): string {
  return value.replace(/[^a-zA-Z0-9_-]/g, "-");
}

export const Facehash = forwardRef<
  ComponentRef<typeof View>,
  Readonly<FacehashProps>
>(function Facehash(
  {
    name,
    size: sizeProp,
    variant: variantProp,
    intensity3d: intensity3dProp,
    shape: shapeProp,
    showInitial: showInitialProp,
    colors: colorsProp,
    faceColor: faceColorProp,
    gradientOverlayClass: _gradientOverlayClass,
    onRenderMouth,
    enableBlink: enableBlinkProp,
    style,
    ...viewProps
  },
  ref
) {
  const ctx = useFacehashContext();

  const size = sizeProp ?? ctx.size ?? DEFAULTS.size;
  const variant = variantProp ?? ctx.variant ?? DEFAULTS.variant;
  const intensity3d =
    intensity3dProp ?? ctx.intensity3d ?? DEFAULTS.intensity3d;
  const shape = shapeProp ?? ctx.shape ?? DEFAULTS.shape;
  const showInitial =
    showInitialProp ?? ctx.showInitial ?? DEFAULTS.showInitial;
  const enableBlink =
    enableBlinkProp ?? ctx.enableBlink ?? DEFAULTS.enableBlink;
  const colors = colorsProp ?? ctx.colors;
  const faceColor = faceColorProp ?? ctx.faceColor ?? DEFAULTS.faceColor;
  const reactId = useId();
  const colorsLength = colors?.length;
  const scene = useMemo(
    () =>
      createFacehashScene({
        name,
        colorsLength,
        intensity3d,
        pose: "seed",
      }),
    [name, colorsLength, intensity3d]
  );

  const colorIndex = scene.data.colorIndex;
  const backgroundColor = colors?.[colorIndex] ?? scene.data.backgroundColor;
  const svgIdPrefix = useMemo(
    () => sanitizeId(`facehash-${reactId}-${name}`),
    [reactId, name]
  );

  return (
    <View
      ref={ref}
      {...viewProps}
      style={[
        styles.container,
        {
          height: size,
          width: size,
          borderRadius: shape === "circle" ? "50%" : 0,
        },
        style,
      ]}
    >
      <FacehashSceneSvg
        backgroundColor={backgroundColor ?? "transparent"}
        enableBlink={enableBlink}
        height="100%"
        width="100%"
        idPrefix={svgIdPrefix}
        scene={scene}
        faceColor={faceColor}
        showInitial={showInitial && !onRenderMouth}
        variant={variant}
      />

      {onRenderMouth && (
        <View pointerEvents="box-none" style={styles.mouth}>
          {onRenderMouth()}
        </View>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  // Spans from 40% to the bottom, so its center sits at 70% of the height,
  // where the initial letter would be.
  mouth: {
    position: "absolute",
    top: "40%",
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 2,
    alignItems: "center",
    justifyContent: "center",
  },
});
