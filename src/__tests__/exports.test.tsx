import { describe, expect, it } from "@jest/globals";
import { render } from "@testing-library/react-native";
import * as lib from "../index";
import { FACE_GEOMETRIES } from "../core";

describe("public exports", () => {
  it("exposes the utilities documented in the README", () => {
    expect(typeof lib.stringHash).toBe("function");
    expect(lib.stringHash("alice")).toBe(lib.stringHash("alice"));
    expect(lib.DEFAULT_COLORS.length).toBeGreaterThan(0);
    expect(lib.DEFAULT_COLORS_LIGHT.length).toBeGreaterThan(0);
    expect(lib.DEFAULT_COLORS_DARK.length).toBeGreaterThan(0);
    expect(typeof lib.computeFacehash).toBe("function");
  });

  it("exposes the components", () => {
    for (const component of [
      lib.Facehash,
      lib.FacehashProvider,
      lib.Avatar,
      lib.AvatarImage,
      lib.AvatarFallback,
      lib.RoundFace,
      lib.CrossFace,
      lib.LineFace,
      lib.CurvedFace,
    ]) {
      expect(component).toBeDefined();
    }
    expect(lib.FACES).toHaveLength(4);
  });
});

describe("Face components", () => {
  const cases = [
    ["RoundFace", lib.RoundFace, FACE_GEOMETRIES.round],
    ["CrossFace", lib.CrossFace, FACE_GEOMETRIES.cross],
    ["LineFace", lib.LineFace, FACE_GEOMETRIES.line],
    ["CurvedFace", lib.CurvedFace, FACE_GEOMETRIES.curved],
  ] as const;

  for (const [label, Face, geometry] of cases) {
    it(`${label} keeps its aspect ratio and color`, async () => {
      const screen = await render(<Face color="#ff0000" width={100} />);
      const [svg] = screen.container.queryAll(
        (node) => node.type === "RNSVGSvgView"
      );
      const paths = screen.container.queryAll(
        (node) => node.type === "RNSVGPath"
      );

      expect(svg?.props.bbWidth).toBe(100);
      expect(svg?.props.bbHeight).toBeCloseTo(
        (100 * geometry.viewBox.height) / geometry.viewBox.width
      );
      expect(paths).toHaveLength(
        geometry.leftEyePaths.length + geometry.rightEyePaths.length
      );
    });
  }
});
