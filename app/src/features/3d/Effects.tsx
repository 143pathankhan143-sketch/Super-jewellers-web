import { Bloom, EffectComposer } from "@react-three/postprocessing";
export default function Effects() {
  return (
    <EffectComposer multisampling={0}>
      <Bloom intensity={0.2} luminanceThreshold={1.5} mipmapBlur />
    </EffectComposer>
  );
}
