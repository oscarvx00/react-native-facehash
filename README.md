# react-native-facehash

Deterministic avatar faces from any string for React Native. Based on [facehash](https://github.com/cossistantcom/cossistant) by Cossistant. Powered by `react-native-svg`.

## Installation

```sh
npm install react-native-facehash react-native-svg
```

> Make sure to also follow the [react-native-svg installation instructions](https://github.com/software-mansion/react-native-svg#installation) for your platform.

## Quick Start

```tsx
import { Facehash } from 'react-native-facehash';

<Facehash name="john@example.com" size={48} />
```

Same string = same face. Always.

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `name` | `string` | Required | String to generate face from |
| `size` | `number \| string` | `40` | Size in pixels, or a percentage of the parent (`"100%"`) |
| `variant` | `"gradient" \| "solid"` | `"gradient"` | Background style |
| `intensity3d` | `"none" \| "subtle" \| "medium" \| "dramatic"` | `"dramatic"` | 3D rotation effect |
| `shape` | `"circle" \| "square"` | `"circle"` | Shape of the face container |
| `showInitial` | `boolean` | `true` | Show first letter below the face |
| `colors` | `string[]` | — | Array of hex colors for the background |
| `faceColor` | `string` | `"#000"` | Color of the eyes and the initial letter |
| `enableBlink` | `boolean` | `false` | Eye blinking animation, with deterministic timing per name |
| `onRenderMouth` | `() => React.ReactNode` | — | Custom renderer that replaces the initial letter |
| `style` | `StyleProp<ViewStyle>` | — | Additional styles for the container |
| `gradientOverlayClass` | `string` | — | **Deprecated.** Web-only (Tailwind); has no effect and will be removed in the next major version |

`Facehash` also accepts any `View` prop (`testID`, `accessibilityLabel`, `onLayout`…) and a `ref` to the container `View`.

## FacehashProvider

Wrap your component tree with `FacehashProvider` to set default props for every `Facehash` and `Avatar` underneath it. Individual instances can still override any value. When providers are nested, the closest one replaces the outer one entirely.

```tsx
import { Avatar, AvatarFallback, AvatarImage, FacehashProvider, Facehash } from 'react-native-facehash';

const BRAND_COLORS = ["#264653", "#2a9d8f", "#e9c46a", "#f4a261", "#e76f51"];

<FacehashProvider colors={BRAND_COLORS} size={48} shape="circle" variant="gradient">
  <Facehash name="alice" />
  <Facehash name="bob" />
  {/* Override a single prop for one instance */}
  <Facehash name="charlie" size={64} />

  {/* Avatar takes size and shape from the provider too */}
  <Avatar>
    <AvatarImage source={user.photo} />
    <AvatarFallback name={user.name} />
  </Avatar>
</FacehashProvider>
```

### Provider props

All props are optional. Any prop set on a `<Facehash>` or `<Avatar>` instance takes precedence over the provider value.

| Prop | Type | Description |
|------|------|-------------|
| `colors` | `string[]` | Background color palette shared by all instances |
| `size` | `number \| string` | Default size (`Facehash` and `Avatar`) |
| `variant` | `"gradient" \| "solid"` | Default background style |
| `intensity3d` | `"none" \| "subtle" \| "medium" \| "dramatic"` | Default 3D effect |
| `shape` | `"circle" \| "square"` | Default container shape (`Facehash` and `Avatar`) |
| `showInitial` | `boolean` | Default for showing the initial letter |
| `enableBlink` | `boolean` | Default for the eye blinking animation |
| `faceColor` | `string` | Default color for face elements |

## Examples

### Basic usage

```tsx
import { Facehash } from 'react-native-facehash';

<Facehash name="alice" size={64} />
```

### Custom colors

```tsx
<Facehash
  name="alice"
  colors={["#264653", "#2a9d8f", "#e9c46a", "#f4a261", "#e76f51"]}
/>
```

### Flat style (no 3D)

```tsx
<Facehash name="charlie" intensity3d="none" variant="solid" />
```

### Square shape

```tsx
<Facehash name="diana" shape="square" size={80} />
```

### Without initial letter

```tsx
<Facehash name="diana" showInitial={false} />
```

### Eye blinking animation

Add a subtle blinking effect to make faces feel alive. The timing is derived from the name, so each face blinks at its own pace:

```tsx
<Facehash name="alive" enableBlink />
```

It runs on React Native's `Animated` API, with no extra dependencies.

### Custom mouth renderer

Replace the initial letter with any custom component:

```tsx
import { ActivityIndicator } from 'react-native';

<Facehash
  name="loading"
  onRenderMouth={() => <ActivityIndicator size="small" color="#fff" />}
/>

// Combine with blinking for a "thinking" avatar
<Facehash
  name="thinking"
  enableBlink
  onRenderMouth={() => <ActivityIndicator size="small" color="#fff" />}
/>
```

## Avatar with image fallback

For image avatars that fall back to a Facehash while the image loads or when it fails:

```tsx
import { Avatar, AvatarFallback, AvatarImage } from 'react-native-facehash';

<Avatar size={40}>
  <AvatarImage source="https://example.com/photo.jpg" accessibilityLabel="User" />
  <AvatarFallback name="john@example.com" />
</Avatar>
```

`AvatarImage` takes a URL string or any React Native image source (`{ uri, headers }`, `require('./photo.png')`…) and forwards every other `Image` prop. Its loading state comes from the image's own `onLoad` / `onError`, and you can follow it with `onLoadingStatusChange`.

`AvatarFallback` renders a `Facehash` by default. For initials instead:

```tsx
<AvatarFallback name="John Doe" facehash={false} />
```

## Face components

The eyes on their own, for custom compositions:

```tsx
import { CrossFace, CurvedFace, FACES, LineFace, RoundFace } from 'react-native-facehash';

<RoundFace width={60} color="#333" />
<CurvedFace width={60} enableBlink />
```

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `width` | `number` | `40` | Width in pixels; the height follows the face's aspect ratio |
| `color` | `string` | `"#000"` | Color of the eyes |
| `enableBlink` | `boolean` | `false` | Eye blinking animation |
| `blinkTimings` | `FacehashBlinkTimings` | 4s cycle | Blink timing, e.g. `computeFacehash({ name }).blinkTimings` |
| `style` | `StyleProp<ViewStyle>` | — | Additional styles for the SVG |

## Exports

```tsx
// Component
import { Facehash } from 'react-native-facehash';

// Provider (shared defaults)
import { FacehashProvider, useFacehashContext } from 'react-native-facehash';

// Avatar with image fallback
import { Avatar, AvatarImage, AvatarFallback, useAvatarContext } from 'react-native-facehash';

// Face components
import { RoundFace, CrossFace, LineFace, CurvedFace, FACES } from 'react-native-facehash';

// Types
import type {
  FacehashProps,
  FacehashContextValue,
  AvatarProps,
  AvatarImageProps,
  AvatarFallbackProps,
  ImageLoadingStatus,
  FaceProps,
  FacehashData,
  FaceType,
  Variant,
  Intensity3D,
  Shape,
} from 'react-native-facehash';

// Utilities
import { stringHash, computeFacehash } from 'react-native-facehash';

// Color palettes
import { DEFAULT_COLORS, DEFAULT_COLORS_LIGHT, DEFAULT_COLORS_DARK } from 'react-native-facehash';
```

## Differences from the web version

This is a React Native port of [facehash](https://github.com/cossistantcom/cossistant). These features of the original are not available:

- **`interactive` (hover animation)** — The original turns the face to the front on hover. There is no hover on touch devices, so it is not implemented.
- **`colorClasses` and `gradientOverlayClass`** — Tailwind classes are a web-only concept. `gradientOverlayClass` is still accepted for compatibility but does nothing and is deprecated.
- **`facehash/next`** — The Next.js image route is specific to the web.

## Contributing

- [Development workflow](CONTRIBUTING.md#development-workflow)
- [Sending a pull request](CONTRIBUTING.md#sending-a-pull-request)
- [Code of conduct](CODE_OF_CONDUCT.md)

## License

MIT — Based on [facehash](https://github.com/cossistantcom/cossistant) by **Cossistant**

---

Made with [create-react-native-library](https://github.com/callstack/react-native-builder-bob)
