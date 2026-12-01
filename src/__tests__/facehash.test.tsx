import { afterEach, describe, expect, it, jest } from "@jest/globals";
import { act, render } from "@testing-library/react-native";
import { createRef, type ComponentRef } from "react";
import { Text, type View } from "react-native";
import {
  computeFacehash,
  createFacehashScene,
  FACE_TYPES,
  type FaceType,
} from "../core";
import { Facehash } from "../facehash";
import { FacehashProvider } from "../facehash-context";
import { FacehashSceneSvg } from "../facehash-scene-svg";

type Screen = Awaited<ReturnType<typeof render>>;

function hostNodes(screen: Screen, type: string) {
  return screen.container.queryAll((node) => node.type === type);
}

function findNameForFaceType(faceType: FaceType): string {
  for (let index = 0; index < 200; index += 1) {
    const candidate = `facehash-${index}`;
    if (computeFacehash({ name: candidate }).faceType === faceType) {
      return candidate;
    }
  }
  throw new Error(`No candidate found for face type: ${faceType}`);
}

/** Vertical scale of the group that wraps both eyes (the blink group). */
function eyesScaleY(screen: Screen): number {
  const eyePath = hostNodes(screen, "RNSVGPath")[0];
  // Path -> eye <G> -> blink <G>
  const blinkGroup = eyePath?.parent?.parent;
  const matrix = blinkGroup?.props.matrix as number[] | undefined;
  // No matrix means an identity transform.
  return matrix?.[3] ?? 1;
}

describe("Facehash", () => {
  it("forwards View props and the ref to the container", async () => {
    const ref = createRef<ComponentRef<typeof View>>();
    const screen = await render(
      <Facehash
        accessibilityLabel="Avatar of alice"
        name="alice"
        ref={ref}
        testID="facehash"
      />
    );

    const container = screen.getByTestId("facehash");
    expect(container.props.accessibilityLabel).toBe("Avatar of alice");
    expect(ref.current).not.toBeNull();
  });

  it("matches the original radial gradient (fades out at 60%)", async () => {
    const screen = await render(<Facehash name="alice" />);
    const [gradient] = hostNodes(screen, "RNSVGRadialGradient");

    // [offset, color, offset, color]
    expect(gradient?.props.gradient[0]).toBe(0);
    expect(gradient?.props.gradient[2]).toBe(0.6);
  });

  it("vertically centers the initial letter like the original", async () => {
    const screen = await render(<Facehash name="alice" />);
    const [text] = hostNodes(screen, "RNSVGText");

    const [span] = hostNodes(screen, "RNSVGTSpan");

    expect(text?.props.alignmentBaseline).toBe("middle");
    expect(span?.props.content).toBe("A");
  });

  it("keeps the gradient when the deprecated gradientOverlayClass is set", async () => {
    const screen = await render(
      <Facehash gradientOverlayClass="bg-gradient" name="alice" />
    );
    expect(hostNodes(screen, "RNSVGRect")).toHaveLength(2);
  });

  it("renders a single background rect for the solid variant", async () => {
    const screen = await render(<Facehash name="alice" variant="solid" />);
    expect(hostNodes(screen, "RNSVGRect")).toHaveLength(1);
  });

  it("replaces the initial with onRenderMouth", async () => {
    const screen = await render(
      <Facehash name="alice" onRenderMouth={() => <Text>mouth</Text>} />
    );
    expect(hostNodes(screen, "RNSVGText")).toHaveLength(0);
    expect(screen.getByText("mouth")).toBeTruthy();
  });

  it("takes defaults from FacehashProvider and lets props override them", async () => {
    const screen = await render(
      <FacehashProvider shape="square" size={64}>
        <Facehash name="alice" testID="from-provider" />
        <Facehash name="bob" size={20} testID="overridden" />
      </FacehashProvider>
    );

    expect(screen.getByTestId("from-provider")).toHaveStyle({
      width: 64,
      height: 64,
      borderRadius: 0,
    });
    expect(screen.getByTestId("overridden")).toHaveStyle({
      width: 20,
      height: 20,
    });
  });
});

describe("Facehash blink", () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it("does not animate the eyes by default", async () => {
    jest.useFakeTimers();
    const screen = await render(<Facehash name="agent-47" />);

    await act(() => jest.advanceTimersByTime(20_000));
    expect(eyesScaleY(screen)).toBe(1);
  });

  it("closes the eyes at the deterministic blink time", async () => {
    jest.useFakeTimers();
    const { delay, duration } = computeFacehash({ name: "agent-47" })
      .blinkTimings.left;
    const screen = await render(<Facehash enableBlink name="agent-47" />);

    expect(eyesScaleY(screen)).toBe(1);

    // Just after the eyes start closing (92% of the cycle) and before 96%.
    await act(() => jest.advanceTimersByTime((delay + duration * 0.95) * 1000));
    const closing = eyesScaleY(screen);
    expect(closing).toBeLessThan(1);

    // Open again at the end of the cycle.
    await act(() => jest.advanceTimersByTime(duration * 0.06 * 1000));
    expect(eyesScaleY(screen)).toBeCloseTo(1, 2);
  });

  it("can be enabled from FacehashProvider", async () => {
    jest.useFakeTimers();
    const { delay, duration } = computeFacehash({ name: "agent-47" })
      .blinkTimings.left;
    const screen = await render(
      <FacehashProvider enableBlink>
        <Facehash name="agent-47" />
      </FacehashProvider>
    );

    await act(() => jest.advanceTimersByTime((delay + duration * 0.95) * 1000));
    expect(eyesScaleY(screen)).toBeLessThan(1);
  });
});

describe("FacehashSceneSvg snapshots", () => {
  async function renderScene(
    name: string,
    options: {
      intensity3d?: "none" | "subtle" | "medium" | "dramatic";
      pose?: "seed" | "front";
    } = {}
  ) {
    const scene = createFacehashScene({
      name,
      intensity3d: options.intensity3d ?? "dramatic",
      pose: options.pose ?? "seed",
    });
    const screen = await render(
      <FacehashSceneSvg
        backgroundColor="#ec4899"
        height={128}
        idPrefix={`snapshot-${name}`}
        scene={scene}
        showInitial
        variant="gradient"
        width={128}
      />
    );
    return screen.toJSON();
  }

  for (const faceType of FACE_TYPES) {
    it(`renders ${faceType} in seeded pose`, async () => {
      const name = findNameForFaceType(faceType);
      expect(await renderScene(name, { pose: "seed" })).toMatchSnapshot();
    });
  }

  for (const faceType of FACE_TYPES) {
    it(`renders ${faceType} in front pose`, async () => {
      const name = findNameForFaceType(faceType);
      expect(await renderScene(name, { pose: "front" })).toMatchSnapshot();
    });
  }

  for (const intensity3d of ["none", "subtle", "medium", "dramatic"] as const) {
    it(`renders projection preset ${intensity3d}`, async () => {
      expect(await renderScene("agent-47", { intensity3d })).toMatchSnapshot();
    });
  }
});
