import { lazy, Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { ACESFilmicToneMapping } from "three";
import { JewelleryModel } from "./JewelleryModel";
import { CameraRig } from "./CameraRig";
import { Lighting } from "./Lighting";
import { Environment } from "./Environment";
import { RendererLifecycle } from "./AnimationController";
import type { SceneProps } from "./types";
const Effects = lazy(() => import("./Effects"));
export default function JewelleryScene({
  emerald = false,
  angle,
  visible,
  mobile,
  view,
  onFailure,
  onReady,
}: SceneProps) {
  return (
    <Canvas
      dpr={mobile ? 1 : [1, 1.5]}
      frameloop={visible ? "demand" : "never"}
      camera={{ position: [0, 0.4, 5.2], fov: 38 }}
      gl={{
        antialias: !mobile,
        alpha: false,
        powerPreference: mobile ? "low-power" : "high-performance",
      }}
      onCreated={({ gl }) => {
        gl.toneMapping = ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.2;
        gl.domElement.setAttribute(
          "aria-label",
          "Interactive conceptual gold ring design study. Drag to rotate, or use the Rotate slider.",
        );
        gl.domElement.setAttribute("role", "img");
      }}
    >
      <color attach="background" args={[emerald ? "#103e34" : "#080808"]} />
      <RendererLifecycle onFailure={onFailure} />
      <Lighting />
      <Suspense fallback={null}>
        <JewelleryModel
          angle={angle}
          animate={visible && !mobile}
          onReady={onReady}
        />
        <CameraRig view={view} animate={visible && !mobile} zoom={emerald} />
        <Environment mobile={mobile} />
      </Suspense>
      {!mobile && (
        <Suspense fallback={null}>
          <Effects />
        </Suspense>
      )}
    </Canvas>
  );
}
