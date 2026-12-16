# API surface

The public API of each package, generated from the sources the packages ship: every public type and member with its
signature and default values, and the doc comments where the package ships them (Unity's C# sources, the web
typings). Bodies are stubs (they compile and do nothing); the packages are the implementation. The reference
documentation is [`docs/api/`](../docs/api). `npm run check:api` compiles these files: TypeScript with `tsc`, C# with `dotnet` against the Unity
stubs in [`tests/stubs`](../tests/stubs), Java with `javac` against the Android SDK's `android.jar`; Swift gets a
static check here and `swiftc -typecheck` on macOS (command in [`tools/README.md`](../tools/README.md#api-surface)).

| Platform | Files |
|---|---|
| Web (`@holoceive/sdk` and `@holoceive/sdk/three`) | [`web.d.ts`](web.d.ts), [`web-three.d.ts`](web-three.d.ts) (the package's `holoceive_sdk.d.ts` and `holoceive_three.d.ts`) |
| Android (Java, `com.holoceive.sdk`) | [`android/com/holoceive/sdk/`](android/com/holoceive/sdk): `ArCoreCamera`, `FocusTarget`, `Holoceive`, `HoloceiveAR`, `HoloceiveEndpoints`, `HoloceiveError`, `HoloceiveException`, `HoloceiveTransport`, `ImageTracker`, `LicenseInfo`, `LicenseState`, `ObjectTracker`, `PresentationFrame`, `PresentationParams`, `SearchStats`, `SeedHelper`, `TrackedTarget` |
| iOS (Swift, `HoloceiveSDK`) | [`ios/HoloceiveAR.swift`](ios/HoloceiveAR.swift) |
| Unity (C#, `Holoceive.Sdk`) | [`unity/HoloceiveAR.cs`](unity/HoloceiveAR.cs) |
