import { describe, expect, it, jest } from "@jest/globals";
import { fireEvent, render } from "@testing-library/react-native";
import { Avatar } from "../avatar";
import { AvatarFallback } from "../avatar-fallback";
import { AvatarImage, type AvatarImageProps } from "../avatar-image";

function renderAvatar(imageProps: AvatarImageProps) {
  return render(
    <Avatar>
      <AvatarImage testID="image" {...imageProps} />
      <AvatarFallback name="John Doe" testID="fallback" />
    </Avatar>
  );
}

describe("AvatarImage", () => {
  it("shows the fallback when there is no source", async () => {
    const screen = await renderAvatar({ source: "" });

    expect(screen.queryByTestId("image")).toBeNull();
    expect(screen.getByTestId("fallback")).toBeTruthy();
  });

  it("stays hidden while loading and appears once loaded", async () => {
    const onLoadingStatusChange = jest.fn();
    const onLoad = jest.fn();
    const screen = await renderAvatar({
      source: "https://example.com/photo.jpg",
      onLoadingStatusChange,
      onLoad,
    });

    const image = screen.getByTestId("image");
    expect(image).toHaveStyle({ opacity: 0 });
    // Fallback is hidden while loading, like the original.
    expect(screen.queryByTestId("fallback")).toBeNull();

    await fireEvent(image, "load", { nativeEvent: {} });

    expect(screen.getByTestId("image")).not.toHaveStyle({ opacity: 0 });
    expect(screen.queryByTestId("fallback")).toBeNull();
    expect(onLoad).toHaveBeenCalledTimes(1);
    expect(onLoadingStatusChange.mock.calls).toEqual([["loading"], ["loaded"]]);
  });

  it("falls back to the facehash when the image fails", async () => {
    const onError = jest.fn();
    const screen = await renderAvatar({
      source: "https://example.com/broken.jpg",
      onError,
    });

    await fireEvent(screen.getByTestId("image"), "error", {
      nativeEvent: { error: "404" },
    });

    expect(screen.queryByTestId("image")).toBeNull();
    expect(screen.getByTestId("fallback")).toBeTruthy();
    expect(onError).toHaveBeenCalledTimes(1);
  });

  it("forwards Image props and accepts any image source", async () => {
    const screen = await renderAvatar({
      source: { uri: "https://example.com/photo.jpg", headers: { a: "b" } },
      accessibilityLabel: "Profile photo",
      blurRadius: 2,
    });

    const image = screen.getByTestId("image");
    expect(image.props.accessibilityLabel).toBe("Profile photo");
    expect(image.props.blurRadius).toBe(2);
    expect(image.props.source).toEqual({
      uri: "https://example.com/photo.jpg",
      headers: { a: "b" },
    });
  });

  it("accepts local assets from require()", async () => {
    const screen = await renderAvatar({ source: 42 });
    expect(screen.getByTestId("image").props.source).toBe(42);
  });

  it("does not restart loading when an inline source object is recreated", async () => {
    const onLoadingStatusChange = jest.fn();
    const tree = (source: AvatarImageProps["source"]) => (
      <Avatar>
        <AvatarImage
          onLoadingStatusChange={onLoadingStatusChange}
          source={source}
          testID="image"
        />
        <AvatarFallback name="John Doe" testID="fallback" />
      </Avatar>
    );
    const screen = await render(tree({ uri: "https://example.com/a.jpg" }));
    await fireEvent(screen.getByTestId("image"), "load", { nativeEvent: {} });

    await screen.rerender(tree({ uri: "https://example.com/a.jpg" }));
    expect(screen.getByTestId("image")).not.toHaveStyle({ opacity: 0 });

    await screen.rerender(tree({ uri: "https://example.com/b.jpg" }));
    expect(screen.getByTestId("image")).toHaveStyle({ opacity: 0 });
    expect(onLoadingStatusChange.mock.calls).toEqual([
      ["loading"],
      ["loaded"],
      ["loading"],
    ]);
  });
});

describe("AvatarFallback", () => {
  it("forwards View props to the facehash", async () => {
    const screen = await render(
      <Avatar>
        <AvatarFallback
          accessibilityLabel="John Doe"
          name="John Doe"
          testID="fallback"
        />
      </Avatar>
    );
    expect(screen.getByTestId("fallback").props.accessibilityLabel).toBe(
      "John Doe"
    );
  });

  it("can render initials instead of a facehash", async () => {
    const screen = await render(
      <Avatar>
        <AvatarFallback facehash={false} name="John Doe" />
      </Avatar>
    );
    expect(screen.getByText("JD")).toBeTruthy();
  });
});
