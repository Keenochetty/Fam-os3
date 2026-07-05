# FitnessMuscleMap Local Expo Module

This local Expo module is the native iOS bridge target for the uploaded SwiftUI `MuscleMap` package.

Implementation path:

1. Keep this repository Expo-first and do not commit a generated `ios/` folder by default.
2. Add the Swift Package dependency from `MuscleMap-main.zip` during the development-build/prebuild step.
3. Use `FitnessMuscleMapView` as the Expo native view that wraps the SwiftUI `MuscleMapView`.
4. Keep Android and web on the React Native SVG fallback in `src/components/fitness/FitnessMuscleMap.tsx`.

Expected dev-build flow:

```bash
npx expo prebuild
npx pod-install
npx expo run:ios
```

Native runtime validation requires macOS and Xcode.
