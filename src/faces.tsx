import Svg, { G, Path } from "react-native-svg";
import type { StyleProp, ViewStyle } from "react-native";
import { BlinkGroup } from "./blink";
import {
  FACE_GEOMETRIES,
  type FaceGeometry,
  type FacehashBlinkTimings,
  type FaceType,
} from "./core";

export type FaceProps = {
  /**
   * Width in pixels. The height follows the face's aspect ratio.
   * @default 40
   */
  width?: number;

  /**
   * Color of the eyes.
   * @default "#000"
   */
  color?: string;

  style?: StyleProp<ViewStyle>;

  /**
   * Enable blinking animation.
   * @default false
   */
  enableBlink?: boolean;

  /**
   * Blink animation timings for the eyes, e.g. from
   * `computeFacehash({ name }).blinkTimings`.
   * @default { left: { delay: 0, duration: 4 }, right: { delay: 0, duration: 4 } }
   */
  blinkTimings?: FacehashBlinkTimings;
};

const DEFAULT_BLINK_TIMINGS: FacehashBlinkTimings = {
  left: { delay: 0, duration: 4 },
  right: { delay: 0, duration: 4 },
};

type FaceGeometrySvgProps = FaceProps & {
  geometry: FaceGeometry;
};

function FaceGeometrySvg({
  width = 40,
  color = "#000",
  style,
  enableBlink = false,
  blinkTimings = DEFAULT_BLINK_TIMINGS,
  geometry,
}: FaceGeometrySvgProps) {
  const { viewBox } = geometry;

  return (
    <Svg
      aria-hidden={true}
      height={(width * viewBox.height) / viewBox.width}
      style={style}
      viewBox={`0 0 ${viewBox.width} ${viewBox.height}`}
      width={width}
    >
      <BlinkGroup
        enabled={enableBlink}
        originX={viewBox.width / 2}
        originY={viewBox.height / 2}
        timing={blinkTimings.left}
      >
        <G>
          {geometry.leftEyePaths.map((path) => (
            <Path d={path} fill={color} key={path} />
          ))}
        </G>
        <G>
          {geometry.rightEyePaths.map((path) => (
            <Path d={path} fill={color} key={path} />
          ))}
        </G>
      </BlinkGroup>
    </Svg>
  );
}

function createFaceComponent(faceType: FaceType) {
  const geometry = FACE_GEOMETRIES[faceType];

  function FaceVariantComponent(props: FaceProps) {
    return <FaceGeometrySvg geometry={geometry} {...props} />;
  }
  FaceVariantComponent.displayName = `${faceType[0]?.toUpperCase()}${faceType.slice(1)}Face`;

  return FaceVariantComponent;
}

/**
 * Round eyes face - simple circular eyes
 */
export const RoundFace = createFaceComponent("round");

/**
 * Cross eyes face - plus-shaped eyes
 */
export const CrossFace = createFaceComponent("cross");

/**
 * Line eyes face - horizontal line eyes
 */
export const LineFace = createFaceComponent("line");

/**
 * Curved eyes face - sleepy/happy curved eyes
 */
export const CurvedFace = createFaceComponent("curved");

/**
 * All available face components
 */
export const FACES = [RoundFace, CrossFace, LineFace, CurvedFace] as const;

export type FaceComponent = (typeof FACES)[number];
