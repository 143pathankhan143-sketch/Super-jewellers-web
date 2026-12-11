import {
  Environment as StudioEnvironment,
  Lightformer,
} from "@react-three/drei";
export function Environment({ mobile }: { mobile: boolean }) {
  return (
    <StudioEnvironment resolution={mobile ? 64 : 128}>
      <Lightformer position={[0, 4, 1]} scale={[6, 2, 1]} intensity={4} />
      <Lightformer
        position={[-3, 1, 2]}
        rotation={[0, Math.PI / 3, 0]}
        scale={[2, 5, 1]}
        intensity={2}
      />
      <Lightformer
        position={[3, 0, -2]}
        rotation={[0, -Math.PI / 3, 0]}
        scale={[2, 5, 1]}
        intensity={3}
        color="#d6ae62"
      />
    </StudioEnvironment>
  );
}
