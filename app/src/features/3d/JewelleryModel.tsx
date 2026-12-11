import { useEffect, useMemo, useRef } from "react";
import { Center, useGLTF } from "@react-three/drei";
import type { Group } from "three";
import { atelierStudy, type ShowcaseAsset } from "./assets";
import { AnimationController } from "./AnimationController";

export function JewelleryModel({
  angle,
  animate,
  onReady,
  asset = atelierStudy,
}: {
  angle: number;
  animate: boolean;
  onReady: () => void;
  asset?: ShowcaseAsset;
}) {
  const { scene } = useGLTF(`${import.meta.env.BASE_URL}${asset.path}`);
  const instance = useMemo(() => scene.clone(true), [scene]);
  const target = useRef<Group>(null);
  useEffect(() => {
    onReady();
  }, [onReady]);
  return (
    <>
      <group ref={target}>
        <Center>
          <primitive object={instance} dispose={null} />
        </Center>
      </group>
      <AnimationController target={target} angle={angle} animate={animate} />
    </>
  );
}
