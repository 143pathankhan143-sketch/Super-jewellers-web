import { useEffect, type RefObject } from "react";
import { useThree } from "@react-three/fiber";
import { gsap } from "gsap";
import type { Group } from "three";

/** Short, demand-rendered interaction tweens; never an endless RAF loop. */
export function AnimationController({
  target,
  angle,
  animate,
}: {
  target: RefObject<Group | null>;
  angle: number;
  animate: boolean;
}) {
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    if (!target.current) return;
    const rotation = target.current.rotation;
    if (!animate) {
      rotation.y = (angle * Math.PI) / 180;
      invalidate();
      return;
    }
    const tween = gsap.to(rotation, {
      y: (angle * Math.PI) / 180,
      duration: 0.45,
      ease: "power2.out",
      onUpdate: invalidate,
    });
    return () => {
      tween.kill();
    };
  }, [target, angle, animate, invalidate]);
  return null;
}
export function RendererLifecycle({ onFailure }: { onFailure: () => void }) {
  const gl = useThree((state) => state.gl);
  useEffect(() => {
    const fail = (event: Event) => {
      event.preventDefault();
      onFailure();
    };
    const element = gl.domElement;
    element.addEventListener("webglcontextlost", fail);
    return () => element.removeEventListener("webglcontextlost", fail);
  }, [gl, onFailure]);
  return null;
}
