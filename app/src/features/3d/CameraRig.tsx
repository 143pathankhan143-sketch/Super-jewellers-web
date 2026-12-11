import { useEffect } from "react";
import { OrbitControls } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { gsap } from "gsap";
import { Vector3 } from "three";
import type { StudioView } from "./types";

interface ControlsHandle {
  target: Vector3;
  update: () => void;
  addEventListener: (name: string, fn: () => void) => void;
  removeEventListener: (name: string, fn: () => void) => void;
}
function CameraTimeline({
  view,
  animate,
}: {
  view: StudioView;
  animate: boolean;
}) {
  const camera = useThree((state) => state.camera),
    controls = useThree((state) => state.controls) as ControlsHandle | null;
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    if (!controls) return;
    const position =
      view === "setting"
        ? { x: 1.1, y: 1.6, z: 3.7 }
        : { x: 0, y: 0.3, z: 4.6 };
    const target =
      view === "setting" ? { x: 0, y: 0.65, z: 0 } : { x: 0, y: 0, z: 0 };
    const update = () => {
      camera.lookAt(controls.target);
      controls.update();
      invalidate();
    };
    if (!animate) {
      camera.position.set(position.x, position.y, position.z);
      controls.target.set(target.x, target.y, target.z);
      update();
      return;
    }
    const timeline = gsap.timeline({
      defaults: { duration: 1.1, ease: "power2.inOut" },
      onUpdate: update,
    });
    timeline.to(camera.position, position, 0).to(controls.target, target, 0);
    // Pointer interaction always wins over the cinematic transition.
    const stop = () => {
      timeline.kill();
    };
    controls.addEventListener("start", stop);
    return () => {
      timeline.kill();
      controls.removeEventListener("start", stop);
    };
  }, [camera, controls, view, animate, invalidate]);
  return null;
}
export function CameraRig({
  zoom = false,
  view,
  animate,
}: {
  zoom?: boolean;
  view: StudioView;
  animate: boolean;
}) {
  return (
    <>
      <OrbitControls
        makeDefault
        enableZoom={zoom}
        minDistance={2.8}
        maxDistance={7}
        enablePan={false}
        enableDamping={false}
        minPolarAngle={Math.PI / 4}
        maxPolarAngle={(Math.PI * 3) / 4}
      />
      <CameraTimeline view={view} animate={animate} />
    </>
  );
}
