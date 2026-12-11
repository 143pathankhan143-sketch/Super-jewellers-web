export function Lighting() {
  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[3, 5, 4]} intensity={4} color="#fff1d5" />
      <directionalLight
        position={[-2, 0, -3]}
        intensity={1.5}
        color="#d4af6a"
      />
    </>
  );
}
