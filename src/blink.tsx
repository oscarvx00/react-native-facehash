import { useEffect, useRef, type ReactNode } from "react";
import { Animated, Easing } from "react-native";
import { G } from "react-native-svg";
import type { FacehashBlinkTiming } from "./core";

/** Fraction of the cycle the eyes stay open (matches the web keyframes). */
const OPEN_FRACTION = 0.92;
/** Fraction of the cycle spent closing, and the same again opening. */
const CLOSE_FRACTION = 0.04;
/** How far the eyes squash when closed. */
const CLOSED_SCALE = 0.05;

const AnimatedG = Animated.createAnimatedComponent(G);

/**
 * Loops a blink on an `Animated.Value`, mirroring the original CSS keyframes:
 * `0%, 92%, 100% { scaleY(1) } 96% { scaleY(0.05) }`, with the initial delay
 * applied once, like `animation-delay`.
 */
function useBlinkScale(timing: FacehashBlinkTiming): Animated.Value {
  const scale = useRef(new Animated.Value(1)).current;
  const { delay, duration } = timing;

  useEffect(() => {
    const cycleMs = duration * 1000;
    const easing = Easing.inOut(Easing.ease);
    const blink = Animated.loop(
      Animated.sequence([
        Animated.delay(cycleMs * OPEN_FRACTION),
        Animated.timing(scale, {
          toValue: CLOSED_SCALE,
          duration: cycleMs * CLOSE_FRACTION,
          easing,
          // SVG transform props are not supported by the native driver.
          useNativeDriver: false,
        }),
        Animated.timing(scale, {
          toValue: 1,
          duration: cycleMs * CLOSE_FRACTION,
          easing,
          useNativeDriver: false,
        }),
      ])
    );
    const animation = Animated.sequence([Animated.delay(delay * 1000), blink]);

    animation.start();
    return () => {
      animation.stop();
      scale.setValue(1);
    };
  }, [scale, delay, duration]);

  return scale;
}

type BlinkGroupProps = {
  children: ReactNode;
  /** Horizontal center of the eyes, in the parent's coordinates. */
  originX: number;
  /** Vertical center of the eyes, in the parent's coordinates. */
  originY: number;
  timing: FacehashBlinkTiming;
};

function AnimatedBlinkGroup({
  children,
  originX,
  originY,
  timing,
}: BlinkGroupProps) {
  const scaleY = useBlinkScale(timing);

  return (
    <AnimatedG originX={originX} originY={originY} scaleY={scaleY}>
      {children}
    </AnimatedG>
  );
}

/**
 * Wraps the eyes in a group that squashes vertically to blink.
 * When disabled (or without timing) it renders a plain, static group.
 */
export function BlinkGroup({
  enabled,
  timing,
  ...props
}: Omit<BlinkGroupProps, "timing"> & {
  enabled: boolean | undefined;
  timing: FacehashBlinkTiming | undefined;
}) {
  if (!(enabled && timing)) {
    return <G>{props.children}</G>;
  }

  return <AnimatedBlinkGroup timing={timing} {...props} />;
}
